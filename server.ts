import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const MIN_SUBMIT_ELAPSED_MS = 1200;

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateLimits = new Map<string, RateEntry>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateLimits.size > 1000) {
    for (const [key, entry] of rateLimits.entries()) {
      if (entry.resetAt <= now) {
        rateLimits.delete(key);
      }
    }
  }
  const existing = rateLimits.get(ip);
  if (!existing || existing.resetAt <= now) {
    rateLimits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (existing.count >= RATE_MAX_REQUESTS) {
    return true;
  }
  existing.count += 1;
  return false;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderBreaks(text: string): string {
  return text.replace(/[\r\n]+/g, ' ').trim();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/feedback', async (req, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const website = typeof body.website === 'string' ? body.website : '';

    // Honeypot: silently succeed when bots fill the hidden field
    if (website.trim().length > 0) {
      res.status(200).json({ ok: true });
      return;
    }

    const openedAt = typeof body.openedAt === 'number' ? body.openedAt : Number(body.openedAt);
    if (!Number.isFinite(openedAt) || Date.now() - openedAt < MIN_SUBMIT_ELAPSED_MS) {
      res.status(400).json({ error: 'Please wait a moment before sending feedback.' });
      return;
    }

    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many feedback messages sent recently. Please try again later.' });
      return;
    }

    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
    if (rawMessage.length < 3 || rawMessage.length > 5000) {
      res.status(400).json({ error: 'Please write a message between 3 and 5,000 characters.' });
      return;
    }

    const rawEmail = typeof body.email === 'string' ? stripHeaderBreaks(body.email) : '';
    if (!rawEmail || rawEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const rawLink = typeof body.appLink === 'string' ? stripHeaderBreaks(body.appLink) : '';
    let safeLink = '';
    if (rawLink) {
      if (rawLink.length > 32768) {
        res.status(400).json({ error: 'Attached app link is too large to send.' });
        return;
      }
      try {
        const parsed = new URL(rawLink);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          res.status(400).json({ error: 'Invalid attached app link.' });
          return;
        }
        safeLink = parsed.toString();
      } catch {
        res.status(400).json({ error: 'Invalid attached app link.' });
        return;
      }
    }

    const turnstileSecret = (process.env.TURNSTILE_SECRET_KEY || '').trim();
    if (turnstileSecret) {
      const token = typeof body.turnstileToken === 'string' ? body.turnstileToken.trim() : '';
      if (!token) {
        res.status(400).json({ error: 'Please complete the verification check.' });
        return;
      }
      try {
        const form = new URLSearchParams({
          secret: turnstileSecret,
          response: token,
          remoteip: clientIp,
        });
        const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
        });
        const verifyJson = (await verifyRes.json()) as { success?: boolean };
        if (!verifyRes.ok || !verifyJson.success) {
          res.status(403).json({ error: 'Verification failed. Please try again.' });
          return;
        }
      } catch {
        res.status(502).json({ error: 'Could not verify the anti-spam check. Please try again.' });
        return;
      }
    }

    const resendKey = (process.env.RESEND_API_KEY || '').trim();
    if (!resendKey) {
      res.status(503).json({ error: 'Feedback email is not configured yet (missing RESEND_API_KEY).' });
      return;
    }

    const toEmail = stripHeaderBreaks(process.env.FEEDBACK_TO_EMAIL || 'adamgreenberg8@gmail.com');
    const fromEmail = stripHeaderBreaks(process.env.FEEDBACK_FROM_EMAIL || 'Text & Intervals <onboarding@resend.dev>');

    const htmlBody =
      '<div style="font-family:sans-serif;line-height:1.5;color:#1d2433">' +
      '<h2 style="margin:0 0 12px;font-size:18px">New feedback from Text &amp; Intervals</h2>' +
      '<p style="margin:0 0 12px"><strong>From:</strong> ' +
      escapeHtml(rawEmail) +
      '</p>' +
      '<div style="padding:12px 14px;border:1px solid #c9d1dc;border-radius:8px;background:#f4f6f8;white-space:pre-wrap">' +
      escapeHtml(rawMessage) +
      '</div>' +
      (safeLink
        ? '<p style="margin:14px 0 0"><strong>Attached input &amp; output:</strong><br><a href="' +
          escapeHtml(safeLink) +
          '" style="word-break:break-all;color:#2b4f9e">' +
          escapeHtml(safeLink) +
          '</a></p>'
        : '') +
      '</div>';

    const textBody =
      'New feedback from Text & Intervals\n\nFrom: ' +
      rawEmail +
      '\n\n' +
      rawMessage +
      (safeLink ? '\n\nAttached input & output:\n' + safeLink : '');

    const payload: Record<string, unknown> = {
      from: fromEmail,
      to: [toEmail],
      subject: `Text & Intervals feedback from ${rawEmail}`,
      reply_to: rawEmail,
      html: htmlBody,
      text: textBody,
    };

    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (!resendRes.ok) {
        const errText = await resendRes.text().catch(() => '');
        console.error('Resend API error:', resendRes.status, errText);
        res.status(502).json({ error: 'Could not send feedback right now. Please try again later.' });
        return;
      }
      res.status(200).json({ ok: true });
    } catch (err) {
      console.error('Feedback send failed:', err);
      res.status(502).json({ error: 'Could not send feedback right now. Please try again later.' });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Text & Intervals listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
