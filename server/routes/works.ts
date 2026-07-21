import { Router, Response } from 'express';
import { db } from '../db';
import { works } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, asc } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

const row = (w: any) => ({
  ...w,
  metrics_json: normalize(w.metrics_json),
  outcomes_json: normalize(w.outcomes_json),
  tech_used_json: normalize(w.tech_used_json),
});
const normalize = (v: any) => (Array.isArray(v) ? v : typeof v === 'string' ? safeParse(v) : []);
const safeParse = (s: string) => {
  try {
    const j = JSON.parse(s);
    return Array.isArray(j) ? j : [];
  } catch {
    return [];
  }
};

// GET /api/bossman/works
router.get('/', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db.select().from(works).orderBy(asc(works.order_index));
    res.json(results.map(row));
  } catch (error) {
    console.error('Error fetching works:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/bossman/works/:id
router.get(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const results = await db.select().from(works).where(eq(works.id, id)).limit(1);
      if (!results[0]) {
        res.status(404).json({ error: 'Work not found' });
        return;
      }
      res.json(row(results[0]));
    } catch (error) {
      console.error('Error fetching work:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// POST /api/bossman/works  (create)
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const b = req.body;
  const id = crypto.randomUUID();
  try {
    await db.insert(works).values({
      id,
      slug: b.slug,
      title: b.title,
      client: b.client || '',
      category: b.category || 'Web',
      tagline: b.tagline || '',
      image: b.image || '',
      accent: b.accent || '#2776ea',
      metrics_json: normalize(b.metrics_json),
      challenge: b.challenge || '',
      solution: b.solution || '',
      outcomes_json: normalize(b.outcomes_json),
      tech_used_json: normalize(b.tech_used_json),
      order_index: b.order_index || 0,
      is_active: b.is_active !== false,
      seo_title: b.seo_title || null,
      seo_desc: b.seo_desc || null,
      canonical_url: b.canonical_url || null,
      og_title: b.og_title || null,
      og_desc: b.og_desc || null,
      og_image: b.og_image || null,
      og_image_alt: b.og_image_alt || null,
      robots: b.robots || 'index, follow',
      focus_keyword: b.focus_keyword || null,
      schema_json: b.schema_json || null,
    });
    res.json({ id, success: true });
  } catch (error) {
    console.error('Error creating work:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/works/:id  (update)
router.put('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const b = req.body;
  try {
    await db
      .update(works)
      .set({
        slug: b.slug,
        title: b.title,
        client: b.client || '',
        category: b.category || 'Web',
        tagline: b.tagline || '',
        image: b.image || '',
        accent: b.accent || '#2776ea',
        metrics_json: normalize(b.metrics_json),
        challenge: b.challenge || '',
        solution: b.solution || '',
        outcomes_json: normalize(b.outcomes_json),
        tech_used_json: normalize(b.tech_used_json),
        order_index: typeof b.order_index === 'number' ? b.order_index : 0,
        is_active: b.is_active !== false,
        seo_title: b.seo_title || null,
        seo_desc: b.seo_desc || null,
        canonical_url: b.canonical_url || null,
        og_title: b.og_title || null,
        og_desc: b.og_desc || null,
        og_image: b.og_image || null,
        og_image_alt: b.og_image_alt || null,
        robots: b.robots || 'index, follow',
        focus_keyword: b.focus_keyword || null,
        schema_json: b.schema_json || null,
      })
      .where(eq(works.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating work:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/works/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(works).where(eq(works.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting work:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
