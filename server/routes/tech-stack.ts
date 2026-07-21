import { Router, Response } from 'express';
import { db } from '../db';
import { techStack } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, asc } from 'drizzle-orm';

const router = Router();

// GET /api/bossman/tech-stack  (admin: all items)
router.get('/', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db.select().from(techStack).orderBy(asc(techStack.order_index));
    res.json(results.map((t) => ({ ...t, is_active: t.is_active ? 1 : 0 })));
  } catch (error) {
    console.error('Error fetching tech stack:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/bossman/tech-stack  (upsert single item)
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id, name, color, logo, categories, order_index, is_active } = req.body;
  try {
    await db
      .insert(techStack)
      .values({
        id,
        name,
        color: color || '#2776ea',
        logo: logo || null,
        categories: categories || '',
        order_index: order_index ?? 0,
        is_active: is_active === 1 || is_active === true,
      })
      .onDuplicateKeyUpdate({
        set: {
          name,
          color: color || '#2776ea',
          logo: logo || null,
          categories: categories || '',
          order_index: order_index ?? 0,
          is_active: is_active === 1 || is_active === true,
        },
      });
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving tech item:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/tech-stack/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(techStack).where(eq(techStack.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting tech item:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
