import React, { useEffect, useRef, useState } from 'react';
import { getShareBaseUrl, pack } from '../lib/share';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  onSent: (toast: string) => void;
  currentSrc: string;
}

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    }
  ) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
}

const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();

export function FeedbackModal({ open, onClose, onSent, currentSrc }: FeedbackModalProps) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [includeLink, setIncludeLink] = useState(false);
  const [website, setWebsite] = useState('');
  const [openedAt, setOpenedAt] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const emailInputRef = useRef<HTMLInputElement>(null);
  const msgInputRef = useRef<HTMLTextAreaElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const hasContent = currentSrc.trim().length > 0;

  useEffect(() => {
    if (!open) return;
    setOpenedAt(Date.now());
    setError('');
    requestAnimationFrame(() => emailInputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    if (!open || !TURNSTILE_SITE_KEY) return;

    let cancelled = false;
    const renderWidget = () => {
      const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (cancelled || !api || !turnstileRef.current || widgetIdRef.current) return;
      widgetIdRef.current = api.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    const existingApi = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    if (existingApi) {
      renderWidget();
    } else {
      let script = document.querySelector('script[data-turnstile]') as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.turnstile = '1';
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderWidget);
      return () => {
        cancelled = true;
        script?.removeEventListener('load', renderWidget);
        const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
        if (api && widgetIdRef.current) {
          api.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
      };
    }

    return () => {
      cancelled = true;
      const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (api && widgetIdRef.current) {
        api.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      emailInputRef.current?.focus();
      return;
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length < 3) {
      setError('Please write at least a few characters.');
      msgInputRef.current?.focus();
      return;
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setError('Please complete the verification check.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      let appLink = '';
      if (includeLink && hasContent) {
        const packed = await pack(currentSrc);
        const base = getShareBaseUrl();
        if (base) {
          appLink = base + '#e' + packed;
        }
      }

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          message: trimmedMessage,
          appLink,
          website,
          openedAt,
          turnstileToken,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not send feedback. Please try again.');
        const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
        if (api && widgetIdRef.current) {
          api.reset(widgetIdRef.current);
          setTurnstileToken('');
        }
        return;
      }

      setEmail('');
      setMessage('');
      setIncludeLink(false);
      setWebsite('');
      setTurnstileToken('');
      onClose();
      onSent('Feedback sent — thank you!');
    } catch {
      setError('Network error while sending feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="fbDlg"
      hidden={!open}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="dbox fb-box" role="dialog" aria-modal="true" aria-labelledby="fbTitle">
        <h2 id="fbTitle">Send feedback</h2>
        <form onSubmit={handleSubmit}>
          <div className="hp-field" aria-hidden="true">
            <label htmlFor="fbWebsite">Website</label>
            <input
              id="fbWebsite"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <label className="fb-label" htmlFor="fbEmail">
            Your email
          </label>
          <input
            id="fbEmail"
            ref={emailInputRef}
            type="email"
            className="fb-input"
            maxLength={254}
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
          />

          <label className="fb-label" htmlFor="fbMessage">
            Message
          </label>
          <textarea
            id="fbMessage"
            ref={msgInputRef}
            className="fb-input fb-textarea"
            rows={5}
            maxLength={5000}
            required
            placeholder="Share a suggestion, bug report, or question…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={submitting}
          />

          <label className={hasContent ? 'fb-check' : 'fb-check disabled'}>
            <input
              type="checkbox"
              checked={includeLink && hasContent}
              disabled={!hasContent || submitting}
              onChange={(e) => setIncludeLink(e.target.checked)}
            />
            <span>
              Include a link to my current input &amp; output{' '}
              <span className="fb-opt">
                {hasContent ? '(great for bug reports or sharing your work)' : '(nothing in editor yet)'}
              </span>
            </span>
          </label>

          {TURNSTILE_SITE_KEY && <div className="fb-turnstile" ref={turnstileRef} />}

          {error && (
            <p className="fb-err" role="alert">
              {error}
            </p>
          )}

          <div className="dbtns">
            <button type="button" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="fb-send" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
