import { Router, Response } from 'express';
import { db } from '../db';
import { navigationLinks } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, asc } from 'drizzle-orm';

const router = Router();

// GET /api/bossman/navigation
router.get('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db
      .select()
      .from(navigationLinks)
      .orderBy(asc(navigationLinks.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching navigation:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Helper for upserting navigation link
async function upsertLink(data: any) {
  const { id, label, url, order_index, parent_id, is_active, location, footer_section } = data;

  await db
    .insert(navigationLinks)
    .values({
      id,
      label,
      url,
      order_index: order_index ?? 0,
      parent_id: parent_id ?? null,
      is_active: is_active === 1 || is_active === true,
      location: location || 'header',
      footer_section: footer_section || null,
    })
    .onDuplicateKeyUpdate({
      set: {
        label,
        url,
        order_index: order_index ?? 0,
        parent_id: parent_id ?? null,
        is_active: is_active === 1 || is_active === true,
        location: location || 'header',
        footer_section: footer_section || null,
      },
    });
}

// POST /api/bossman/navigation
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await upsertLink(req.body);
    res.json({ success: true });
  } catch (error) {
    console.error('Error in POST navigation:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/navigation
router.put('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await upsertLink(req.body);
    res.json({ success: true });
  } catch (error) {
    console.error('Error in PUT navigation:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/navigation/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(navigationLinks).where(eq(navigationLinks.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting navigation link:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
