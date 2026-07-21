import { Helmet } from 'react-helmet-async';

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
  const alreadyBranded = /Zaynco(\s+(Solutions|Digital Solutions|LLC))?\s*$/i.test(title.trim());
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

  // Normalize schema to array, always wrap in @graph for clean JSON-LD
  const schemas = schema ? (Array.isArray(schema) ? schema : [schema]) : null;

  return (
    <Helmet>
      {/* Core */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta name="robots" content={resolvedRobots} />

      {/* Open Graph (Facebook, LinkedIn, WhatsApp, etc.) */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={resolvedOgTitle} />
      <meta property="og:description" content={resolvedOgDesc} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImg} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      {ogImageAlt && <meta property="og:image:alt" content={ogImageAlt} />}

      {/* Twitter / X Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={resolvedOgTitle} />
      <meta name="twitter:description" content={resolvedOgDesc} />
      <meta name="twitter:image" content={ogImg} />
      {ogImageAlt && <meta name="twitter:image:alt" content={ogImageAlt} />}

      {/* WhatsApp / iMessage (additional OG) */}
      <meta property="og:image:type" content="image/png" />

      {/* JSON-LD Schema Markup */}
      {schemas &&
        schemas.map((s, i) => (
          <script key={i} type="application/ld+json">
            {JSON.stringify(s)}
          </script>
        ))}
    </Helmet>
  );
}
