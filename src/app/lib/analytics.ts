const GA_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID;
const CLARITY_ID = import.meta.env.VITE_CLARITY_PROJECT_ID;

declare global {
  interface Window {
    dataLayer: unknown[];
    clarity?: {
      q?: unknown[];
      (...args: unknown[]): void;
    };
  }
}

export function initAnalytics() {
  if (GA_ID && GA_ID !== 'G-XXXXXXXXXX') {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function gtag(...args: any[]) {
      window.dataLayer.push(args);
    }
    (gtag as any).js = new Date().toISOString();
    gtag('config', GA_ID, { anonymize_ip: true });
    (window as any).gtag = gtag;
  }
  if (CLARITY_ID && CLARITY_ID !== 'xxxxxxxxxx') {
    window.clarity =
      window.clarity ||
      ((...args: unknown[]) => {
        (window.clarity!.q = window.clarity!.q || []).push(args);
      });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
    document.head.appendChild(s);
  }
}

export function trackLead(source: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).gtag?.('event', 'generate_lead', { method: source, currency: 'USD', value: 0 });
}
