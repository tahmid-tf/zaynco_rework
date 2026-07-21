import { Router, Request, Response } from 'express';
import { db } from '../db';
import { inquiries } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, desc } from 'drizzle-orm';

const router = Router();

// GET /api/bossman/inquiries
router.get('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db.select().from(inquiries).orderBy(desc(inquiries.created_at));

    // Flatten payload_json fields onto each inquiry object
    const flattened = results.map((inq) => {
      let payload: any = {};
      try {
        payload =
          typeof inq.payload_json === 'string' ? JSON.parse(inq.payload_json) : inq.payload_json;
      } catch (e) {
        console.error('Failed to parse payload_json for inquiry:', inq.id);
      }

      return {
        id: inq.id,
        type: inq.type,
        status: inq.status,
        created_at: inq.created_at,
        // Spread payload fields (name, email, company, message, etc.)
        ...payload,
      };
    });

    res.json(flattened);
  } catch (error) {
    console.error('Error fetching inquiries:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/inquiries/:id
router.put('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    await db.update(inquiries).set({ status }).where(eq(inquiries.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating inquiry status:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/inquiries/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(inquiries).where(eq(inquiries.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting inquiry:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
