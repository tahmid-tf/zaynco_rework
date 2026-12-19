import { useEffect } from 'react';

const SITE_NAME = 'Zaynco';
const SITE_URL = 'https://zaynco.com';

interface SEOProps {
  title: string;
  description: string;
  schema?: object | object[];
  canonicalPath?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  robots?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  noSuffix?: boolean;
}

/* Sets a meta tag in place, reusing the one from index.html; an empty value removes it. */
function setMeta(attribute: 'name' | 'property', key: string, content?: string) {
  const [tag, ...duplicates] = document.head.querySelectorAll(`meta[${attribute}="${key}"]`);
  duplicates.forEach((duplicate) => duplicate.remove());
  if (!content) {
    tag?.remove();
    return;
  }
  const meta = tag ?? document.head.appendChild(document.createElement('meta'));
  meta.setAttribute(attribute, key);
  meta.setAttribute('content', content);
}

function setCanonical(href: string) {
  const link =
    document.head.querySelector('link[rel="canonical"]') ??
    document.head.appendChild(document.createElement('link'));
  link.setAttribute('rel', 'canonical');
  link.setAttribute('href', href);
}

/**
 * Title, description, canonical, share tags and JSON-LD for the current page. Written from an
 * effect because react-helmet-async stops updating once React suspends and reveals a page.
 */
export function SEO({
  title,
  description,
  schema,
  canonicalPath,
  canonicalUrl,
  ogTitle,
  ogDescription,
  ogImage = '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
  ogImageAlt,
  robots = 'index, follow',
  twitterCard = 'summary_large_image',
  noSuffix = false,
}: SEOProps) {
  const alreadyBranded = /\bZaynco\b/i.test(title);
  const fullTitle = noSuffix || alreadyBranded ? title : `${title} | ${SITE_NAME}`;
  const canonical =
    canonicalUrl || (canonicalPath != null ? `${SITE_URL}${canonicalPath}` : SITE_URL);

  // Safe image path resolution
  const resolvedOgImage = ogImage || '/uploads/zaynco-llc-social-share-image-ab4b7a.webp';
  const ogImg = resolvedOgImage.startsWith('http')
    ? resolvedOgImage
    : `${SITE_URL}${resolvedOgImage}`;

  const resolvedOgTitle = ogTitle || fullTitle;
  const resolvedOgDesc = ogDescription || description;
  const resolvedRobots = robots || 'index, follow';

  // A string, so the effect only reruns when the schema's content changes.
  const schemaJson = schema ? JSON.stringify(Array.isArray(schema) ? schema : [schema]) : '';

  useEffect(() => {
    document.title = fullTitle;
    setCanonical(canonical);
    setMeta('name', 'description', description);
    setMeta('name', 'robots', resolvedRobots);

    // Open Graph (Facebook, LinkedIn, WhatsApp, etc.)
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('property', 'og:title', resolvedOgTitle);
    setMeta('property', 'og:description', resolvedOgDesc);
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:image', ogImg);
    setMeta('property', 'og:image:alt', ogImageAlt);

    // Twitter / X card
    setMeta('name', 'twitter:card', twitterCard);
    setMeta('name', 'twitter:title', resolvedOgTitle);
    setMeta('name', 'twitter:description', resolvedOgDesc);
    setMeta('name', 'twitter:image', ogImg);
    setMeta('name', 'twitter:image:alt', ogImageAlt);
  }, [
    fullTitle,
    canonical,
    description,
    resolvedRobots,
    resolvedOgTitle,
    resolvedOgDesc,
    ogImg,
    ogImageAlt,
    twitterCard,
  ]);

  useEffect(() => {
    if (!schemaJson) return;
    const scripts = (JSON.parse(schemaJson) as object[]).map((item) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(item);
      return document.head.appendChild(script);
    });
    return () => scripts.forEach((script) => script.remove());
  }, [schemaJson]);

  return null;
}
