interface Env {
  RESEND_API_KEY?: string;
  FEEDBACK_TO_EMAIL?: string;
  FEEDBACK_FROM_EMAIL?: string;
  TURNSTILE_SECRET_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const MAX_BODY_BYTES = 64 * 1024;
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

function jsonResponse(payload: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Feedback submission is too large.' }, 413);
  }

  let body: Record<string, unknown> = {};
  try {
    const rawText = await request.text();
    if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'Feedback submission is too large.' }, 413);
    }
    const parsed: unknown = rawText ? JSON.parse(rawText) : {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return jsonResponse({ error: 'Invalid feedback payload.' }, 400);
  }

  const website = typeof body.website === 'string' ? body.website : '';
  if (website.trim().length > 0) {
    return jsonResponse({ ok: true }, 200);
  }

  const openedAt = typeof body.openedAt === 'number' ? body.openedAt : Number(body.openedAt);
  if (!Number.isFinite(openedAt) || Date.now() - openedAt < MIN_SUBMIT_ELAPSED_MS) {
    return jsonResponse({ error: 'Please wait a moment before sending feedback.' }, 400);
  }

  const clientIp = request.headers.get('cf-connecting-ip') || 'unknown';
  if (isRateLimited(clientIp)) {
    return jsonResponse({ error: 'Too many feedback messages sent recently. Please try again later.' }, 429);
  }

  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (rawMessage.length < 3 || rawMessage.length > 5000) {
    return jsonResponse({ error: 'Please write a message between 3 and 5,000 characters.' }, 400);
  }

  const rawEmail = typeof body.email === 'string' ? stripHeaderBreaks(body.email) : '';
  if (!rawEmail || rawEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
  }

  const rawLink = typeof body.appLink === 'string' ? stripHeaderBreaks(body.appLink) : '';
  let safeLink = '';
  if (rawLink) {
    if (rawLink.length > 32768) {
      return jsonResponse({ error: 'Attached app link is too large to send.' }, 400);
    }
    try {
      const parsedUrl = new URL(rawLink);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        return jsonResponse({ error: 'Invalid attached app link.' }, 400);
      }
      safeLink = parsedUrl.toString();
    } catch {
      return jsonResponse({ error: 'Invalid attached app link.' }, 400);
    }
  }

  const turnstileSecret = (env.TURNSTILE_SECRET_KEY || '').trim();
  if (turnstileSecret) {
    const token = typeof body.turnstileToken === 'string' ? body.turnstileToken.trim() : '';
    if (!token) {
      return jsonResponse({ error: 'Please complete the verification check.' }, 400);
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
        return jsonResponse({ error: 'Verification failed. Please try again.' }, 403);
      }
    } catch {
      return jsonResponse({ error: 'Could not verify the anti-spam check. Please try again.' }, 502);
    }
  }

  const resendKey = (env.RESEND_API_KEY || '').trim();
  if (!resendKey) {
    return jsonResponse({ error: 'Feedback email is not configured yet (missing RESEND_API_KEY).' }, 503);
  }

  const toEmail = stripHeaderBreaks(env.FEEDBACK_TO_EMAIL || 'adamgreenberg8@gmail.com');
  const fromEmail = stripHeaderBreaks(env.FEEDBACK_FROM_EMAIL || 'Text & Intervals <onboarding@resend.dev>');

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

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `Text & Intervals feedback from ${rawEmail}`,
        reply_to: rawEmail,
        html: htmlBody,
        text: textBody,
      }),
    });
    if (!resendRes.ok) {
      const errText = await resendRes.text().catch(() => '');
      console.error('Resend API error:', resendRes.status, errText);
      return jsonResponse({ error: 'Could not send feedback right now. Please try again later.' }, 502);
    }
    return jsonResponse({ ok: true }, 200);
  } catch (err) {
    console.error('Feedback send failed:', err);
    return jsonResponse({ error: 'Could not send feedback right now. Please try again later.' }, 502);
  }
}
