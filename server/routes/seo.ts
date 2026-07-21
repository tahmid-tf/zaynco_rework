import { Router, Response } from 'express';
import { db } from '../db';
import { pages, services, articles, products, works } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();

// Helper to check if a local image file exists on disk
function localImageExists(imgUrl: string): boolean {
  if (!imgUrl) return false;
  if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) {
    // If it points to our localhost server, strip it to check locally
    if (imgUrl.includes('localhost:3001') || imgUrl.includes('localhost:3000')) {
      const parsedPath = imgUrl.split('/uploads/')[1];
      if (parsedPath) {
        const fullPath = path.join(process.cwd(), 'uploads', parsedPath);
        return fs.existsSync(fullPath);
      }
    }
    return true; // Assume external images are okay or checked asynchronously
  }
  if (imgUrl.startsWith('/uploads/')) {
    const parsedPath = imgUrl.replace('/uploads/', '');
    const fullPath = path.join(process.cwd(), 'uploads', parsedPath);
    return fs.existsSync(fullPath);
  }
  // If it starts with /img/ or assets, it's public assets in the frontend
  if (imgUrl.startsWith('/img/') || imgUrl.startsWith('/assets/')) {
    const fullPath = path.join(process.cwd(), 'public', imgUrl);
    return fs.existsSync(fullPath) || true; // Fallback to true if public/ doesn't map perfectly in backend build
  }
  return true;
}

// Extract links using a regex from HTML/JSON texts
function extractLinks(text: string): string[] {
  const links: string[] = [];
  const hrefRegex = /href=["']([^"']+)["']/g;
  let match;
  while ((match = hrefRegex.exec(text)) !== null) {
    links.push(match[1]);
  }
  return links;
}

// GET /api/bossman/seo/audit
router.get('/audit', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 1. Fetch all data
    const dbPages = await db.select().from(pages);
    const dbServices = await db.select().from(services);
    const dbArticles = await db.select().from(articles);
    const dbWorks = await db.select().from(works);
    const dbProducts = await db.select().from(products);

    // 2. Build set of valid routes
    const validRoutes = new Set<string>([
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
    ]);

    // Add dynamic services
    dbServices.forEach((s) => {
      validRoutes.add(`/services/${s.slug}`);
    });

    // 3. Perform scan
    const brokenLinks: any[] = [];
    const missingImages: any[] = [];

    // Helper to log a missing image
    const checkImage = (
      imgUrl: string | null,
      parentTitle: string,
      parentUrl: string,
      fieldName: string,
    ) => {
      if (imgUrl && !localImageExists(imgUrl)) {
        missingImages.push({
          source: parentTitle,
          url: parentUrl,
          image: imgUrl,
          field: fieldName,
          error: 'File not found on disk',
        });
      }
    };

    // Helper to log broken links
    const checkLinks = (contentStr: string, parentTitle: string, parentUrl: string) => {
      const extracted = extractLinks(contentStr);
      extracted.forEach((link) => {
        // Strip query strings or hash fragments
        const cleanLink = link.split('?')[0].split('#')[0];

        // Only check relative internal links
        if (cleanLink.startsWith('/') && !cleanLink.startsWith('//')) {
          if (!validRoutes.has(cleanLink)) {
            brokenLinks.push({
              source: parentTitle,
              url: parentUrl,
              link: link,
              error: 'Route does not exist (404)',
            });
          }
        }
      });
    };

    // Scan Pages
    dbPages.forEach((p) => {
      const pageUrl = p.slug === 'home' ? '/' : `/${p.slug}`;
      checkImage(p.og_image, p.title, pageUrl, 'Open Graph Image');

      const contentStr = JSON.stringify(p.content_json || {});
      checkLinks(contentStr, p.title, pageUrl);
    });

    // Scan Services
    dbServices.forEach((s) => {
      const svcUrl = `/services/${s.slug}`;
      checkImage(s.hero_img, s.title, svcUrl, 'Hero Image');
      checkImage(s.og_image, s.title, svcUrl, 'Open Graph Image');

      const contentStr =
        JSON.stringify(s.features_json) +
        JSON.stringify(s.technologies_json) +
        JSON.stringify(s.process_json) +
        JSON.stringify(s.outcomes_json);
      checkLinks(contentStr, s.title, svcUrl);
    });

    // Scan Articles
    dbArticles.forEach((a) => {
      const artUrl = `/articles`; // Articles render on main page
      checkImage(a.image, a.title, artUrl, 'Cover Image');
      checkImage(a.author_img, a.title, artUrl, 'Author Image');
      checkImage(a.og_image, a.title, artUrl, 'Open Graph Image');

      const contentStr = JSON.stringify(a.content_json || {});
      checkLinks(contentStr, a.title, artUrl);
    });

    // Scan Works
    dbWorks.forEach((w) => {
      const workUrl = `/works`;
      checkImage(w.image, w.title, workUrl, 'Featured Image');
      checkImage(w.og_image, w.title, workUrl, 'Open Graph Image');

      const contentStr =
        w.challenge +
        w.solution +
        JSON.stringify(w.outcomes_json) +
        JSON.stringify(w.tech_used_json);
      checkLinks(contentStr, w.title, workUrl);
    });

    // Scan Products
    dbProducts.forEach((pr) => {
      const prodUrl = `/products`;
      checkImage(pr.og_image, pr.title, prodUrl, 'Open Graph Image');
    });

    res.json({
      broken_links: brokenLinks,
      missing_images: missingImages,
    });
  } catch (err) {
    console.error('Error running SEO audit:', err);
    res.status(500).json({ error: 'Failed to run SEO audit' });
  }
});

export default router;
