import { Router, Request, Response } from 'express';
import { db } from '../db';
import { pages, pageBlocks } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq } from 'drizzle-orm';

const router = Router();

// GET /api/bossman/pages
router.get('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db.select().from(pages);

    // Map boolean to 1/0 to be safe for frontend comparisons
    const mapped = results.map((p) => ({
      ...p,
      is_published: p.is_published ? 1 : 0,
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Error fetching pages:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/bossman/pages/:id
router.get(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const results = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
      const page = results[0];

      if (!page) {
        res.status(404).json({ error: 'Page not found' });
        return;
      }

      // Fetch page blocks (we will implement CMS blocks later, return empty array for now)
      const blocks = await db.select().from(pageBlocks).where(eq(pageBlocks.page_id, id));

      res.json({
        ...page,
        is_published: page.is_published ? 1 : 0,
        blocks: blocks || [],
      });
    } catch (error) {
      console.error('Error fetching page details:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// POST /api/bossman/pages
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const {
    slug,
    title,
    seo_title,
    seo_desc,
    is_published,
    canonical_url,
    og_title,
    og_desc,
    og_image,
    og_image_alt,
    robots,
    focus_keyword,
    schema_json,
  } = req.body;
  const id = crypto.randomUUID();

  try {
    await db.insert(pages).values({
      id,
      slug,
      title,
      seo_title: seo_title || null,
      seo_desc: seo_desc || null,
      canonical_url: canonical_url || null,
      og_title: og_title || null,
      og_desc: og_desc || null,
      og_image: og_image || null,
      og_image_alt: og_image_alt || null,
      robots: robots || 'index, follow',
      focus_keyword: focus_keyword || null,
      schema_json: schema_json || null,
      is_published: is_published === 1 || is_published === true,
    });

    res.json({ id, success: true });
  } catch (error) {
    console.error('Error creating page:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/pages/:id
router.put('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const {
    slug,
    title,
    seo_title,
    seo_desc,
    is_published,
    content_json,
    canonical_url,
    og_title,
    og_desc,
    og_image,
    og_image_alt,
    robots,
    focus_keyword,
    schema_json,
  } = req.body;

  try {
    const updateData: any = {
      slug,
      title,
      seo_title: seo_title || null,
      seo_desc: seo_desc || null,
      canonical_url: canonical_url || null,
      og_title: og_title || null,
      og_desc: og_desc || null,
      og_image: og_image || null,
      og_image_alt: og_image_alt || null,
      robots: robots || 'index, follow',
      focus_keyword: focus_keyword || null,
      schema_json: schema_json || null,
      is_published: is_published === 1 || is_published === true,
    };

    if (content_json !== undefined) {
      updateData.content_json = content_json;
    }

    await db.update(pages).set(updateData).where(eq(pages.id, id));

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating page:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/pages/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(pages).where(eq(pages.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting page:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
