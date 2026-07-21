import { Router, Request, Response } from 'express';
import { db } from '../db';
import { cmsCategories } from '../../src/db/schema';
import { eq, and, asc } from 'drizzle-orm';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import * as crypto from 'crypto';

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC ENDPOINTS
// ─────────────────────────────────────────────────────────────────────────────

// GET categories by section
router.get('/public/:section', async (req: Request, res: Response): Promise<void> => {
  const { section } = req.params;
  try {
    const results = await db
      .select()
      .from(cmsCategories)
      .where(eq(cmsCategories.section, section))
      .orderBy(asc(cmsCategories.name));

    res.json(results);
  } catch (error) {
    console.error('Error fetching public categories:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN ENDPOINTS (Protected)
// ─────────────────────────────────────────────────────────────────────────────

// GET categories by section for admin
router.get(
  '/admin/:section',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { section } = req.params;
    try {
      const results = await db
        .select()
        .from(cmsCategories)
        .where(eq(cmsCategories.section, section))
        .orderBy(asc(cmsCategories.name));

      res.json(results);
    } catch (error) {
      console.error('Error fetching admin categories:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// POST Create Category
router.post(
  '/admin',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { section, name, slug } = req.body;

    if (!section || !name || !slug) {
      res.status(400).json({ error: 'Section, name, and slug are required' });
      return;
    }

    try {
      const id = crypto.randomUUID();
      await db.insert(cmsCategories).values({
        id,
        section,
        name,
        slug: slug
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      });

      res.json({ success: true, id });
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// PUT Update Category
router.put(
  '/admin/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const { name, slug } = req.body;

    if (!name || !slug) {
      res.status(400).json({ error: 'Name and slug are required' });
      return;
    }

    try {
      await db
        .update(cmsCategories)
        .set({
          name,
          slug: slug
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, ''),
        })
        .where(eq(cmsCategories.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error('Error updating category:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// DELETE Delete Category
router.delete(
  '/admin/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      await db.delete(cmsCategories).where(eq(cmsCategories.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting category:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

export default router;
