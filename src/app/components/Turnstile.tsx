import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    onloadTurnstileCallback?: () => void;
    turnstile?: {
      render: (
        el: HTMLElement | string,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          'error-callback'?: () => void;
          'expired-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
          size?: 'normal' | 'compact' | 'flexible';
          appearance?: 'always' | 'execute' | 'interaction-only';
        },
      ) => string;
      remove: (id: string) => void;
      reset: (id?: string) => void;
    };
  }
}

const SCRIPT_ID = 'cf-turnstile-script';
let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    window.onloadTurnstileCallback = () => {
      resolve();
    };

    const existingScript = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existingScript) {
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if (window.turnstile) {
          clearInterval(interval);
          resolve();
        } else if (attempts > 50) {
          clearInterval(interval);
          resolve();
        }
      }, 100);
      return;
    }

    const s = document.createElement('script');
    s.id = SCRIPT_ID;
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onloadTurnstileCallback';
    s.async = true;
    s.defer = true;
    s.onerror = (err) => {
      scriptPromise = null;
      reject(err);
    };
    document.head.appendChild(s);
  });

  return scriptPromise;
}

export function Turnstile({
  siteKey,
  onToken,
  theme = 'auto',
  size,
  appearance,
  className = 'my-4 flex justify-center min-h-[65px]',
}: {
  siteKey: string;
  onToken: (token: string) => void;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact' | 'flexible';
  /** 'interaction-only' keeps the widget hidden unless Cloudflare needs the visitor to act. */
  appearance?: 'always' | 'execute' | 'interaction-only';
  /** Replaces the default wrapper classes, e.g. to drop the reserved height. */
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [nearViewport, setNearViewport] = useState(
    () => typeof window !== 'undefined' && !('IntersectionObserver' in window),
  );

  // Cloudflare's script and challenge are heavy third-party work, so wait until the form is
  // about a screen away instead of running them on every page load.
  useEffect(() => {
    const container = containerRef.current;
    if (!siteKey || nearViewport || !container) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setNearViewport(true);
      },
      { rootMargin: '100% 0px' },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, [siteKey, nearViewport]);

  // Cloudflare draws the widget in a closed shadow root, so CSS can't tell whether it's showing.
  // Mirror that on the wrapper for layouts that hide an invisible (interaction-only) check.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      container.toggleAttribute('data-visible', container.scrollHeight > 0);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [siteKey]);

  useEffect(() => {
    if (!siteKey || !nearViewport) return;
    let isMounted = true;

    loadScript()
      .then(() => {
        if (!isMounted || !containerRef.current || !window.turnstile) return;

        if (widgetIdRef.current && window.turnstile.remove) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {}
          widgetIdRef.current = null;
        }

        try {
          const id = window.turnstile.render(containerRef.current, {
            sitekey: siteKey,
            theme,
            size,
            ...(appearance ? { appearance } : {}),
            callback: (t: string) => {
              if (isMounted) onToken(t);
            },
          });
          widgetIdRef.current = id;
        } catch (err) {
          console.error('Turnstile render error:', err);
        }
      })
      .catch((err) => {
        console.error('Turnstile script load error:', err);
      });

    return () => {
      isMounted = false;
      if (widgetIdRef.current && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {}
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, size, appearance, nearViewport]);

  if (!siteKey) return null;

  return <div ref={containerRef} className={className} />;
}
