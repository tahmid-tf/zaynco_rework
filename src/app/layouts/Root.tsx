import { useEffect, useRef, useState, Suspense } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { Helmet } from 'react-helmet-async';
import { KEYFRAMES, Navbar, Footer, ChatWidget } from '../_shared';
import { LeadDrawerProvider } from '../components/LeadDrawer';
import { MobileQuickActionBar } from '../components/MobileQuickActionBar';
import { RouteSplash } from '../components/RouteSplash';
import { applyFavicon } from '../lib/favicon';
import { fetchPublicJson } from '../lib/publicData';

const THEME_KEY = 'zaynco-theme';
const SID_KEY = 'zaynco_sid';
const SID_TTL = 30 * 24 * 60 * 60 * 1000; // 30 days

// Stable per-browser session id (used for analytics session dedup + bounce rate).
// Generated client-side, persisted with a 30-day rolling expiry.
function getSessionId(): string {
  try {
    const now = Date.now();
    const raw = localStorage.getItem(SID_KEY);
    if (raw) {
      const { id, ts } = JSON.parse(raw);
      if (id && now - ts < SID_TTL) {
        localStorage.setItem(SID_KEY, JSON.stringify({ id, ts: now }));
        return id;
      }
    }
    const id = (crypto as any).randomUUID?.() ?? `${now}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(SID_KEY, JSON.stringify({ id, ts: now }));
    return id;
  } catch {
    return 'anon';
  }
}

// Fire-and-forget POST via sendBeacon (or fetch keepalive fallback).
function beacon(url: string, payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
      return;
    }
  } catch {
    /* fall through */
  }
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

// Apply a theme ('system' | 'light' | 'dark') by toggling the class on <html>.
function applyThemeClass(theme: string) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  if (theme === 'system' || !theme) {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.add(isDark ? 'dark' : 'light');
  } else {
    root.classList.add(theme);
  }
}

// Inject <script> nodes parsed from an HTML string into a target container.
function injectScripts(html: string, target: 'head' | 'body') {
  const container = document.createElement('div');
  container.innerHTML = html;
  Array.from(container.childNodes).forEach((node) => {
    if (node.nodeName === 'SCRIPT') {
      const script = document.createElement('script');
      Array.from((node as Element).attributes).forEach((attr) =>
        script.setAttribute(attr.name, attr.value),
      );
      script.innerHTML = (node as Element).innerHTML;
      script.setAttribute('data-injected', target);
      (target === 'head' ? document.head : document.body).appendChild(script);
    }
  });
}

export function Root() {
  const location = useLocation();
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const isHome = path === '/' || path === '/home';
  const usesLightDesign =
    isHome ||
    path === '/about' ||
    path === '/profile' ||
    path === '/products' ||
    path === '/brief' ||
    path === '/contact' ||
    path === '/career' ||
    path === '/privacy' ||
    path === '/terms' ||
    /^\/articles(?:\/|$)/.test(path) ||
    /^\/services(?:\/|$)/.test(path) ||
    /^\/works(?:\/|$)/.test(path);
  const defaultTheme = useRef(isHome ? 'dark' : 'system');
  const [settings, setSettings] = useState<Record<string, string>>({});

  // 1. Apply the visitor's preference or the site's default theme.
  useEffect(() => {
    applyThemeClass(localStorage.getItem(THEME_KEY) || defaultTheme.current);

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const current = localStorage.getItem(THEME_KEY) || defaultTheme.current;
      if (current === 'system') applyThemeClass('system');
    };
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  // 2. Settings: scripts, custom CSS, theme colors + default mode.
  useEffect(() => {
    let applied = false;
    fetchPublicJson<any>('/api/settings')
      .then((data: any) => {
        setSettings(data);

        // Default theme from settings only if the visitor hasn't chosen one.
        if (data.themeDefaultMode) {
          defaultTheme.current = data.themeDefaultMode;
          if (!localStorage.getItem(THEME_KEY)) applyThemeClass(defaultTheme.current);
        }

        // Theme colors & typography → CSS c ustom properties.
        const root = document.documentElement;
        if (data.themePrimaryColor) root.style.setProperty('--primary', data.themePrimaryColor);
        if (data.themeAccentColor) root.style.setProperty('--accent', data.themeAccentColor);
        else if (data.themePrimaryColor) root.style.setProperty('--accent', data.themePrimaryColor);

        // Core Colors overrides
        if (data.themeBgColor) root.style.setProperty('--background', data.themeBgColor);
        if (data.themeFgColor) root.style.setProperty('--foreground', data.themeFgColor);
        if (data.themeCardColor) root.style.setProperty('--card', data.themeCardColor);
        if (data.themeMutedColor)
          root.style.setProperty('--muted-foreground', data.themeMutedColor);
        if (data.themeBorderColor) root.style.setProperty('--border', data.themeBorderColor);

        // Typography overrides
        // Keep the loaded brand fonts as fallbacks so an unloaded CMS font never drops to serif.
        if (data.themeFontHeading)
          root.style.setProperty(
            '--font-display',
            `${data.themeFontHeading}, 'Plus Jakarta Sans', 'Inter', sans-serif`,
          );
        if (data.themeFontBody)
          root.style.setProperty('--font-body', `${data.themeFontBody}, 'Inter', sans-serif`);

        if (data.fontSizeBase) root.style.setProperty('--font-size', data.fontSizeBase);
        if (data.fontSizeH1) root.style.setProperty('--text-size-h1', data.fontSizeH1);
        if (data.fontSizeH2) root.style.setProperty('--text-size-h2', data.fontSizeH2);
        if (data.fontSizeH3) root.style.setProperty('--text-size-h3', data.fontSizeH3);
        if (data.fontSizeH4) root.style.setProperty('--text-size-h4', data.fontSizeH4);

        // Custom CSS override.
        if (data.customCss) {
          const style = document.createElement('style');
          style.setAttribute('data-injected', 'head');
          style.innerHTML = data.customCss;
          document.head.appendChild(style);
        }

        // Favicon override.
        const favUrl = data.brandFaviconUrl || data.siteFavicon;
        if (favUrl) {
          applyFavicon(favUrl);
        }

        // Default Open Graph / Twitter share image override.
        if (data.ogDefaultImage) {
          const og = data.ogDefaultImage.startsWith('http')
            ? data.ogDefaultImage
            : `https://zaynco.com${data.ogDefaultImage.startsWith('/') ? '' : '/'}${data.ogDefaultImage}`;
          const setMeta = (selector: string) => {
            const m = document.querySelector<HTMLMetaElement>(selector);
            if (m) m.content = og;
          };
          setMeta('meta[property="og:image"]');
          setMeta('meta[name="twitter:image"]');
        }

        // Tracking / widget scripts.
        if (data.customHeadScripts) injectScripts(data.customHeadScripts, 'head');
        if (data.customBodyScripts) injectScripts(data.customBodyScripts, 'body');

        applied = true;
      })
      .catch((err) => console.error('Failed to load settings:', err));

    return () => {
      document.querySelectorAll('[data-injected]').forEach((el) => el.remove());
      void applied;
    };
  }, []);

  // Hash links use the router's scroll restoration to reach their target.
  useEffect(() => {
    if (location.hash) return;

    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    scrollToTop();
    const frame = requestAnimationFrame(scrollToTop);

    const mainEl = document.getElementById('main-content');
    if (mainEl) {
      mainEl.focus({ preventScroll: true });
    }
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

  // 4. Analytics: record a page view on every route change (public pages only).
  useEffect(() => {
    const p = location.pathname;
    // Skip admin area + static asset-ish paths.
    if (p.startsWith('/bossman')) return;
    beacon('/api/analytics/track', {
      path: p,
      referrer: document.referrer,
      session_id: getSessionId(),
    });
  }, [location.pathname]);

  // 5. Broken-image runtime monitor: capture <img> load failures via capture-phase
  //    error events (img errors don't bubble) and report once per src per session.
  useEffect(() => {
    const reported = new Set<string>();
    const handler = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (!(t instanceof HTMLImageElement)) return;
      const src = t.currentSrc || t.src || '';
      if (!src || reported.has(src)) return;
      reported.add(src);
      beacon('/api/analytics/broken', {
        kind: 'image',
        url: src,
        source: 'runtime',
        found_on: location.pathname,
      });
    };
    // capture: true is required — resource load errors do not bubble to window.
    window.addEventListener('error', handler, true);
    return () => window.removeEventListener('error', handler, true);
  }, []);

  return (
    <LeadDrawerProvider>
      <div
        className={`relative min-h-screen w-full overflow-x-clip${usesLightDesign ? ' zayn-light-layout' : ''}${isHome ? ' zayn-home-layout' : ''}`}
        style={{
          background: 'var(--background)',
          color: 'var(--foreground)',
          fontFamily: "var(--home-body, 'Inter', sans-serif)",
        }}
      >
        <Helmet>
          <style>{KEYFRAMES}</style>
        </Helmet>
        {/* <a href="#main-content" className="skip-link">
          Skip to Content
        </a> */}
        <ScrollRestoration />
        {/* Shared brand gradient for icon strokes (see the .zayn-light-layout icon rules in HomePage.css). */}
        <svg className="home-brand-defs" width="0" height="0" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient
              id="home-brand-stroke"
              gradientUnits="userSpaceOnUse"
              x1="2"
              y1="12"
              x2="22"
              y2="12"
            >
              <stop offset="0" stopColor="#0a3f8f" />
              <stop offset="0.52" stopColor="#1a56c0" />
              <stop offset="1" stopColor="#2376ed" />
            </linearGradient>
          </defs>
        </svg>
        <Navbar />
        <main id="main-content" tabIndex={-1} className="outline-none">
          <Suspense
            fallback={
              <div className="flex h-[50vh] items-center justify-center">
                <div className="w-6 h-6 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
        <Footer />
        <ChatWidget settings={settings} />
        <MobileQuickActionBar />
        <RouteSplash />
      </div>
    </LeadDrawerProvider>
  );
}
