import { Router, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { db } from '../db';
import { inquiries } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, desc } from 'drizzle-orm';

const router = Router();

// GET /api/bossman/inquiries
router.get('/', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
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

      let formattedDate = '';
      if (inq.created_at) {
        try {
          formattedDate = new Date(inq.created_at).toISOString();
        } catch {
          formattedDate = String(inq.created_at);
        }
      }

      return {
        ...payload,
        id: inq.id,
        type: inq.type,
        status: inq.status,
        created_at: formattedDate || inq.created_at,
        payload_json: payload,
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
    // 1. Fetch inquiry record to locate associated disk files
    const records = await db.select().from(inquiries).where(eq(inquiries.id, id)).limit(1);
    if (records.length > 0) {
      const inq = records[0];
      let payload: any = {};
      try {
        payload =
          typeof inq.payload_json === 'string' ? JSON.parse(inq.payload_json) : inq.payload_json;
      } catch {}

      // Delete files from payload.files array
      if (payload && Array.isArray(payload.files)) {
        for (const f of payload.files) {
          if (f.url) {
            const relPath = f.url.startsWith('/') ? f.url.substring(1) : f.url;
            const diskPath = path.join(process.cwd(), relPath);
            if (fs.existsSync(diskPath)) {
              try {
                fs.unlinkSync(diskPath);
                console.log(`✓ Deleted inquiry file from disk: ${diskPath}`);
              } catch (e) {
                console.error(`Failed to delete disk file: ${diskPath}`, e);
              }
            }
          }
        }
      }

      // Also scan payload.message for any uploaded filename paths in /uploads/
      const messageText = payload?.message || '';
      const uploadMatches = messageText.match(/\/uploads\/[^\s"')]+/g);
      if (uploadMatches) {
        for (const u of uploadMatches) {
          const relPath = u.startsWith('/') ? u.substring(1) : u;
          const diskPath = path.join(process.cwd(), relPath);
          if (fs.existsSync(diskPath)) {
            try {
              fs.unlinkSync(diskPath);
              console.log(`✓ Deleted message upload file from disk: ${diskPath}`);
            } catch (e) {
              console.error(`Failed to delete message file: ${diskPath}`, e);
            }
          }
        }
      }
    }

    // 2. Delete inquiry database record
    await db.delete(inquiries).where(eq(inquiries.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting inquiry:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
