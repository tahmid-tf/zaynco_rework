export function applyFavicon(url?: string) {
  if (!url) return;
  const faviconUrl = url.trim();
  if (!faviconUrl) return;

  const selectors = [
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="apple-touch-icon"]',
    'link[rel="apple-touch-icon-precomposed"]',
  ];

  let found = false;
  selectors.forEach((sel) => {
    const links = document.querySelectorAll<HTMLLinkElement>(sel);
    links.forEach((l) => {
      l.href = faviconUrl;
      found = true;
    });
  });

  if (!found) {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = faviconUrl;
    document.head.appendChild(link);
  }
}
