import { Router, Response } from 'express';
import { db } from '../db';
import { jobs } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, asc, inArray } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

export async function clearLegacyJobsOnStartup() {
  try {
    await db
      .delete(jobs)
      .where(inArray(jobs.slug, ['fs-engineer', 'uiux-designer', 'marketing-lead']));
    await db
      .delete(jobs)
      .where(inArray(jobs.id, ['fs-engineer', 'uiux-designer', 'marketing-lead']));
  } catch (err) {
    console.error('Failed to clear legacy jobs:', err);
  }
}

const normalize = (v: any) => (Array.isArray(v) ? v : typeof v === 'string' ? safeParse(v) : []);
const safeParse = (s: string) => {
  try {
    const j = JSON.parse(s);
    return Array.isArray(j) ? j : [];
  } catch {
    return [];
  }
};
const row = (j: any) => ({
  ...j,
  responsibilities_json: normalize(j.responsibilities_json),
  requirements_json: normalize(j.requirements_json),
});

// GET /api/bossman/jobs
router.get('/', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    await clearLegacyJobsOnStartup();
    const results = await db.select().from(jobs).orderBy(asc(jobs.order_index));
    res.json(results.map(row));
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/bossman/jobs/:id
router.get(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const results = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
      if (!results[0]) {
        res.status(404).json({ error: 'Job not found' });
        return;
      }
      res.json(row(results[0]));
    } catch (error) {
      console.error('Error fetching job:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

const SEO = (b: any) => ({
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

// POST /api/bossman/jobs  (create)
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const b = req.body;
  const id = crypto.randomUUID();
  try {
    await db.insert(jobs).values({
      id,
      slug: b.slug,
      title: b.title,
      department: b.department || '',
      location: b.location || '',
      salary: b.salary || '',
      summary: b.summary || '',
      accent: b.accent || '#2776ea',
      responsibilities_json: normalize(b.responsibilities_json),
      requirements_json: normalize(b.requirements_json),
      order_index: b.order_index || 0,
      is_active: b.is_active !== false,
      ...SEO(b),
    });
    res.json({ id, success: true });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/jobs/:id  (update)
router.put('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const b = req.body;
  try {
    await db
      .update(jobs)
      .set({
        slug: b.slug,
        title: b.title,
        department: b.department || '',
        location: b.location || '',
        salary: b.salary || '',
        summary: b.summary || '',
        accent: b.accent || '#2776ea',
        responsibilities_json: normalize(b.responsibilities_json),
        requirements_json: normalize(b.requirements_json),
        order_index: typeof b.order_index === 'number' ? b.order_index : 0,
        is_active: b.is_active !== false,
        ...SEO(b),
      })
      .where(eq(jobs.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/jobs/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(jobs).where(eq(jobs.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
