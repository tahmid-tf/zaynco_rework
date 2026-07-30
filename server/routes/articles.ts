import { Router, Response } from 'express';
import { db } from '../db';
import { articles } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, asc } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

const normalize = (v: any) => (Array.isArray(v) ? v : typeof v === 'string' ? safeParse(v) : []);
const safeParse = (s: string) => {
  try {
    const j = JSON.parse(s);
    return Array.isArray(j) ? j : [];
  } catch {
    return [];
  }
};
const row = (a: any) => ({ ...a, content_json: normalize(a.content_json) });

// GET /api/bossman/articles
router.get('/', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db.select().from(articles).orderBy(asc(articles.order_index));
    res.json(results.map(row));
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/bossman/articles/:id
router.get(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const results = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
      if (!results[0]) {
        res.status(404).json({ error: 'Article not found' });
        return;
      }
      res.json(row(results[0]));
    } catch (error) {
      console.error('Error fetching article:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// POST /api/bossman/articles  (create)
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const b = req.body;
  const id = crypto.randomUUID();
  try {
    await db.insert(articles).values({
      id,
      slug: b.slug,
      title: b.title,
      category: b.category || 'Technology',
      excerpt: b.excerpt || '',
      content_json: normalize(b.content_json),
      date: b.date || '',
      read_time: b.read_time || '',
      author_name: b.author_name || 'Staff Correspondent',
      author_role: b.author_role || 'Technical Writer',
      author_img: b.author_img || '',
      image: b.image || '',
      accent: b.accent || '#2776ea',
      order_index: b.order_index || 0,
      is_active: b.is_active !== false && b.is_active !== 0 && b.is_active !== '0',
      show_toc: b.show_toc !== false && b.show_toc !== 0 && b.show_toc !== '0',
      seo_title: b.seo_title || null,
      seo_desc: b.seo_desc || null,
      canonical_url: b.canonical_url || null,
      og_title: b.og_title || null,
      og_desc: b.og_desc || null,
      og_image: b.og_image || null,
      og_image_alt: b.og_image_alt || null,
      robots: b.robots || 'index, follow',
      focus_keyword: b.focus_keyword || null,
    });
    res.json({ id, success: true });
  } catch (error) {
    console.error('Error creating article:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/articles/:id  (update)
router.put('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const b = req.body;
  try {
    await db
      .update(articles)
      .set({
        slug: b.slug,
        title: b.title,
        category: b.category || 'Technology',
        excerpt: b.excerpt || '',
        content_json: normalize(b.content_json),
        date: b.date || '',
        read_time: b.read_time || '',
        author_name: b.author_name || 'Staff Correspondent',
        author_role: b.author_role || 'Technical Writer',
        author_img: b.author_img || '',
        image: b.image || '',
        accent: b.accent || '#2776ea',
        order_index: typeof b.order_index === 'number' ? b.order_index : 0,
        is_active: b.is_active !== false && b.is_active !== 0 && b.is_active !== '0',
        show_toc: b.show_toc !== false && b.show_toc !== 0 && b.show_toc !== '0',
        seo_title: b.seo_title || null,
        seo_desc: b.seo_desc || null,
        canonical_url: b.canonical_url || null,
        og_title: b.og_title || null,
        og_desc: b.og_desc || null,
        og_image: b.og_image || null,
        og_image_alt: b.og_image_alt || null,
        robots: b.robots || 'index, follow',
        focus_keyword: b.focus_keyword || null,
      })
      .where(eq(articles.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating article:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/articles/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(articles).where(eq(articles.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting article:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
