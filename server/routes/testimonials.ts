import { Router, Response } from 'express';
import { db } from '../db';
import { testimonials } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, asc } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

// GET /api/bossman/testimonials
router.get('/', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db.select().from(testimonials).orderBy(asc(testimonials.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/bossman/testimonials/:id
router.get(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      const results = await db.select().from(testimonials).where(eq(testimonials.id, id)).limit(1);
      if (!results[0]) {
        res.status(404).json({ error: 'Testimonial not found' });
        return;
      }
      res.json(results[0]);
    } catch (error) {
      console.error('Error fetching testimonial:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// POST /api/bossman/testimonials  (create)
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const b = req.body;
  const id = crypto.randomUUID();
  try {
    await db.insert(testimonials).values({
      id,
      author: b.author || '',
      role: b.role || '',
      company: b.company || '',
      avatar: b.avatar || '',
      body: b.body || '',
      rating: b.rating ?? 5,
      accent: b.accent || '#2776ea',
      is_active: b.is_active !== false,
      order_index: b.order_index ?? 0,
    });
    res.json({ id, success: true });
  } catch (error) {
    console.error('Error creating testimonial:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/testimonials/:id  (update)
router.put(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const b = req.body;
    try {
      await db
        .update(testimonials)
        .set({
          author: b.author,
          role: b.role,
          company: b.company,
          avatar: b.avatar,
          body: b.body,
          rating: b.rating,
          accent: b.accent,
          is_active: b.is_active,
          order_index: b.order_index,
        })
        .where(eq(testimonials.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error updating testimonial:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// DELETE /api/bossman/testimonials/:id
router.delete(
  '/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      await db.delete(testimonials).where(eq(testimonials.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting testimonial:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

export default router;
