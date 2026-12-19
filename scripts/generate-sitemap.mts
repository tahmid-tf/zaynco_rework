import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function buildSitemap(paths: string[], origin: string): string {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = paths
    .map(
      (p) => `  <url>\n    <loc>${origin}${p}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// Static routes + every service slug. Update when routes change.
const STATIC_PATHS = [
  '/',
  '/services',
  '/products',
  '/about',
  '/contact',
  '/articles',
  '/career',
  '/works',
  '/profile',
  '/brief',
  '/privacy',
  '/terms',
];
const SERVICE_SLUGS = [
  'web-development',
  'mobile-apps',
  'digital-marketing',
  'ux-design',
  'iot-solutions',
  'branding',
  'dpp',
  'offshore-staff-augmentation',
];

async function main() {
  const origin = process.env.SITE_ORIGIN ?? 'https://zaynco.com';

  const { db } = await import('../server/db');
  const { works, articles } = await import('../src/db/schema');
  const { eq } = await import('drizzle-orm');

  const [workRows, articleRows] = await Promise.all([
    db.select({ slug: works.slug }).from(works).where(eq(works.is_active, true)),
    db.select({ slug: articles.slug }).from(articles).where(eq(articles.is_active, true)),
  ]);

  const paths = [
    ...STATIC_PATHS,
    ...SERVICE_SLUGS.map((s) => `/services/${s}`),
    ...workRows.map((w) => `/works/${w.slug}`),
    ...articleRows.map((a) => `/articles/${a.slug}`),
  ];
  const xml = buildSitemap(paths, origin);
  const out = resolve(process.cwd(), 'public/sitemap.xml');
  await writeFile(out, xml, 'utf8');
  console.log(`Sitemap written: ${paths.length} URLs → ${out}`);
  process.exit(0);
}

// run when executed directly
const isDirect =
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1] === fileURLToPath(import.meta.url);
if (isDirect) void main();
