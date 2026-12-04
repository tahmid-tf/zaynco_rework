import { useEffect, useState } from 'react';
import { fetchPublicJson } from './publicData';

const HERO_CONTENT_TIMEOUT_MS = 1800;
const HERO_FONTS = ['700 48px "Bricolage Grotesque"', '400 16px "DM Sans"'];
const HERO_FONT_FAMILIES = ['Bricolage Grotesque', 'DM Sans'];

type CmsPage = { content_json?: unknown };

function parsePage<T extends CmsPage>(page: T | undefined) {
  if (typeof page?.content_json === 'string') {
    try {
      page.content_json = JSON.parse(page.content_json);
    } catch {
      page.content_json = undefined;
    }
  }
  return page;
}

// The last CMS copy is kept locally so a repeat visit can show the hero on its first frame.
function readCachedPage<T>(key: string): { page: T; raw: string } | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? { page: JSON.parse(raw) as T, raw } : undefined;
  } catch {
    return undefined;
  }
}

// fonts.check() also returns true before the stylesheet declares a family, so look for a
// loaded face of each family instead.
function heroFontsLoaded() {
  if (typeof document === 'undefined' || !document.fonts) return true;
  const loaded = new Set<string>();
  document.fonts.forEach((face) => {
    if (face.status === 'loaded') loaded.add(face.family.replace(/["']/g, ''));
  });
  return HERO_FONT_FAMILIES.every((family) => loaded.has(family));
}

// The Google Fonts stylesheet loads asynchronously, so wait for it before asking for the
// hero's fonts; otherwise the heading could swap fonts in the middle of its entrance.
function waitForHeroFonts(): Promise<unknown> {
  if (!document.fonts) return Promise.resolve();
  const loadFonts = () => Promise.all(HERO_FONTS.map((font) => document.fonts.load(font)));
  const sheet = document.querySelector<HTMLLinkElement>(
    'link[rel="stylesheet"][href*="fonts.googleapis.com"]',
  );
  if (!sheet || sheet.media !== 'print') return loadFonts();
  return new Promise((resolve) => sheet.addEventListener('load', resolve, { once: true })).then(
    loadFonts,
  );
}

/**
 * Loads a CMS page (`/api/pages/<slug>`) for a page with an animated hero. A cached copy
 * renders on the first frame of a repeat visit; `heroReady` turns true once the CMS copy and
 * display fonts are in, or after a short fallback, so the hero never animates in the built-in
 * copy or a fallback font and then swaps.
 */
export function useCmsPage<T extends CmsPage>(slug: string) {
  const cacheKey = 'zaynco:' + slug + '-page';
  const [cached] = useState(() => readCachedPage<T>(cacheKey));
  const [page, setPage] = useState<T | undefined>(() => parsePage(cached?.page));
  const [contentReady, setContentReady] = useState(() => Boolean(cached));
  const [fontsReady, setFontsReady] = useState(heroFontsLoaded);

  useEffect(() => {
    let active = true;
    fetchPublicJson<T>('/api/pages/' + slug)
      .then((fresh) => {
        if (!active) return;
        const raw = JSON.stringify(fresh);
        // Unchanged since the cached copy: skip a full-page re-render during the entrance.
        if (raw === cached?.raw) return;
        try {
          window.localStorage.setItem(cacheKey, raw);
        } catch {
          // Storage can be full or disabled; the page still works without the cache.
        }
        setPage(parsePage(fresh));
      })
      .catch((error: unknown) => {
        if (active) console.error('Failed to load page ' + slug + ':', error);
      })
      .finally(() => {
        if (active) setContentReady(true);
      });
    waitForHeroFonts()
      .catch(() => {})
      .then(() => {
        if (active) setFontsReady(true);
      });
    // Fall back to the built-in copy and fonts if the CMS or font service is slow.
    const fallback = window.setTimeout(() => {
      setContentReady(true);
      setFontsReady(true);
    }, HERO_CONTENT_TIMEOUT_MS);
    return () => {
      active = false;
      window.clearTimeout(fallback);
    };
  }, [slug, cacheKey, cached]);

  return { page, heroReady: contentReady && fontsReady };
}
