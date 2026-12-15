export const HIDDEN_SERVICE_SLUG = 'dpp';

export function isHiddenServicePath(pathname: string) {
  const [, section, slug] = pathname.toLowerCase().split('/');
  if (section !== 'services' || !slug) return false;
  try {
    return decodeURIComponent(slug).toLowerCase() === HIDDEN_SERVICE_SLUG;
  } catch {
    return false;
  }
}

export function linksToHiddenService(href: string) {
  try {
    const url = new URL(href, 'https://zaynco.com');
    return (
      (url.hostname === 'zaynco.com' || url.hostname === 'www.zaynco.com') &&
      isHiddenServicePath(url.pathname)
    );
  } catch {
    return false;
  }
}
