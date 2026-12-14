import { useEffect, useRef, useState } from 'react';
import { api } from './api';

/** Must match STAFF_LOGIN_ACTION in backend/src/lib/turnstile.ts. */
export const STAFF_LOGIN_ACTION = 'staff-login';
/** Must match MINISTRY_LOGIN_ACTION in backend/src/lib/turnstile.ts. */
export const MINISTRY_LOGIN_ACTION = 'ministry-login';
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi } }

let scriptLoad: Promise<TurnstileApi> | null = null;
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptLoad ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile unavailable')));
    script.onerror = () => { scriptLoad = null; reject(new Error('Turnstile unavailable')); };
    document.head.appendChild(script);
  });
  return scriptLoad;
}

/** Staff sign-in human check. */
export function useStaffTurnstile() {
  return useTurnstile(STAFF_LOGIN_ACTION);
}

/**
 * Cloudflare's human check for a sign-in form. The API says whether it is on (site key or null).
 * `required` stays false while it is off, so local development signs in as before.
 * Tokens are single-use: call `reset()` after every sign-in attempt.
 */
export function useTurnstile(action: string) {
  // A callback ref, so the widget draws even when the form mounts after the site key arrives.
  const [element, container] = useState<HTMLDivElement | null>(null);
  const widget = useRef<string | null>(null);
  const [siteKey, setSiteKey] = useState<string | null>(null);
  const [token, setToken] = useState('');
  const [loadError, setLoadError] = useState('');
  const waiters = useRef<Array<(value: string) => void>>([]);
  const receive = (value: string) => {
    setToken(value);
    if (value) { waiters.current.forEach(resolve => resolve(value)); waiters.current = []; }
  };

  useEffect(() => {
    let active = true;
    // The API enforces the check either way; this only decides whether to draw the widget.
    Promise.resolve()
      .then(() => api<{ siteKey: string | null } | undefined>('/api/auth/turnstile'))
      .then((res) => { if (active) setSiteKey(res?.siteKey ?? null); })
      .catch(() => { if (active) setLoadError('Could not load the human check. Refresh the page.'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!siteKey || !element) return;
    let cancelled = false;
    loadTurnstile().then((turnstile) => {
      if (cancelled) return;
      widget.current = turnstile.render(element, {
        sitekey: siteKey,
        action,
        callback: receive,
        'expired-callback': () => setToken(''),
        'error-callback': () => setToken(''),
      });
    }).catch(() => { if (!cancelled) setLoadError('Could not load the human check. Refresh the page.'); });
    return () => {
      cancelled = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
      setToken('');
    };
  }, [siteKey, action, element]);

  return {
    container,
    required: siteKey !== null,
    token,
    loadError,
    reset() {
      setToken('');
      if (widget.current) window.turnstile?.reset(widget.current);
    },
    /** Spends the current token and waits for a new one (up to 30 s), for a second request in one sign-in. */
    fresh(): Promise<string> {
      if (siteKey === null) return Promise.resolve('');
      setToken('');
      const next = new Promise<string>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Please complete the human check and try again.')), 30_000);
        waiters.current.push(value => { clearTimeout(timer); resolve(value); });
      });
      if (widget.current) window.turnstile?.reset(widget.current);
      return next;
    },
  };
}
