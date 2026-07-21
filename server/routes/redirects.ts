import { Router } from 'express';
import { db } from '../db';
import { redirects } from '../../src/db/schema';
import { eq } from 'drizzle-orm';
import * as crypto from 'crypto';
import { requireAdmin } from '../middleware/auth';

const router = Router();

// GET /api/bossman/redirects
router.get('/', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(redirects).orderBy(redirects.created_at);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch redirects' });
  }
});

// POST /api/bossman/redirects
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { from_path, to_path, status_code = 301, is_active = true } = req.body;
    if (!from_path || !to_path)
      return res.status(400).json({ error: 'from_path and to_path required' });
    const id = crypto.randomUUID();
    await db.insert(redirects).values({ id, from_path, to_path, status_code, is_active });
    res.json({ id, from_path, to_path, status_code, is_active });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create redirect' });
  }
});

// PUT /api/bossman/redirects/:id
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const { from_path, to_path, status_code, is_active } = req.body;
    await db
      .update(redirects)
      .set({ from_path, to_path, status_code, is_active })
      .where(eq(redirects.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update redirect' });
  }
});

// DELETE /api/bossman/redirects/:id
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.delete(redirects).where(eq(redirects.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete redirect' });
  }
});

export default router;
