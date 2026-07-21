import { Router, Response } from 'express';
import { db } from '../db';
import { services } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, asc } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

// ── Admin routes (protected) ──────────────────────────────────────────────────

// GET /api/bossman/services
router.get('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db.select().from(services).orderBy(asc(services.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/bossman/services/:id
router.get(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const results = await db.select().from(services).where(eq(services.id, id)).limit(1);
      if (!results[0]) {
        res.status(404).json({ error: 'Service not found' });
        return;
      }
      res.json(results[0]);
    } catch (error) {
      console.error('Error fetching service:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// POST /api/bossman/services
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const {
    slug,
    title,
    tagline,
    short_desc,
    accent,
    hero_img,
    category,
    features_json,
    technologies_json,
    process_json,
    outcomes_json,
    related_slugs_json,
    faqs_json,
    order_index,
    is_active,
    seo_title,
    seo_desc,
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
    await db.insert(services).values({
      id,
      slug,
      title,
      tagline,
      short_desc: short_desc || '',
      accent: accent || '#2776ea',
      hero_img: hero_img || '',
      category: category || 'Development',
      features_json: features_json || [],
      technologies_json: technologies_json || [],
      process_json: process_json || [],
      outcomes_json: outcomes_json || [],
      related_slugs_json: related_slugs_json || [],
      faqs_json: faqs_json || [],
      order_index: order_index || 0,
      is_active: is_active !== false,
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
    });
    res.json({ id, success: true });
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/services/:id
router.put('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const {
    slug,
    title,
    tagline,
    short_desc,
    accent,
    hero_img,
    category,
    features_json,
    technologies_json,
    process_json,
    outcomes_json,
    related_slugs_json,
    faqs_json,
    order_index,
    is_active,
    seo_title,
    seo_desc,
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
    await db
      .update(services)
      .set({
        slug,
        title,
        tagline,
        short_desc: short_desc || '',
        accent: accent || '#2776ea',
        hero_img: hero_img || '',
        category: category || 'Development',
        features_json: features_json || [],
        technologies_json: technologies_json || [],
        process_json: process_json || [],
        outcomes_json: outcomes_json || [],
        related_slugs_json: related_slugs_json || [],
        faqs_json: faqs_json || [],
        order_index: typeof order_index === 'number' ? order_index : 0,
        is_active: is_active !== false,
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
      })
      .where(eq(services.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating service:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/services/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(services).where(eq(services.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting service:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
