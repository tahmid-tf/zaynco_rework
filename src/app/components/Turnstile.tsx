import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          theme?: 'light' | 'dark' | 'auto';
          size?: 'normal' | 'compact';
        },
      ) => string;
      remove: (id: string) => void;
    };
  }
}

const SCRIPT_ID = 'cf-turnstile-script';

function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.turnstile) return resolve();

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
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.onload = () => {
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if (window.turnstile) {
          clearInterval(interval);
          resolve();
        } else if (attempts > 20) {
          clearInterval(interval);
          resolve();
        }
      }, 50);
    };
    s.onerror = () => reject(new Error('Failed to load Turnstile'));
    document.head.appendChild(s);
  });
}

export function Turnstile({
  siteKey,
  onToken,
  theme = 'auto',
}: {
  siteKey: string;
  onToken: (token: string) => void;
  theme?: 'light' | 'dark' | 'auto';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;

    loadScript()
      .then(() => {
        if (cancelled || !ref.current) return;

        let renderAttempts = 0;
        const tryRender = () => {
          if (cancelled || !ref.current) return;
          if (window.turnstile && typeof window.turnstile.render === 'function') {
            try {
              if (widgetId.current && window.turnstile.remove) {
                try {
                  window.turnstile.remove(widgetId.current);
                } catch {}
              }
              widgetId.current = window.turnstile.render(ref.current, {
                sitekey: siteKey,
                theme,
                callback: onToken,
              });
            } catch (err) {
              console.error('Turnstile render error:', err);
            }
          } else if (renderAttempts < 30) {
            renderAttempts++;
            setTimeout(tryRender, 100);
          }
        };

        tryRender();
      })
      .catch((err) => {
        console.error('Turnstile script error:', err);
        setError(true);
      });

    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile && typeof window.turnstile.remove === 'function') {
        try {
          window.turnstile.remove(widgetId.current);
        } catch {}
      }
    };
  }, [siteKey, onToken, theme]);

  if (!siteKey) return null;

  if (error)
    return (
      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
        Spam protection active.
      </p>
    );

  return <div ref={ref} className="my-4 flex justify-center min-h-[65px]" />;
}
