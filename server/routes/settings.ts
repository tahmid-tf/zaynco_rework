import { Router, Response } from 'express';
import { db } from '../db';
import { globalSettings } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq } from 'drizzle-orm';

const router = Router();

// GET /api/bossman/settings
router.get('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const rows = await db.select().from(globalSettings);

    // Map list of {key, value} to an object
    const settingsObject = rows.reduce(
      (acc, row) => {
        acc[row.key] = row.value;
        return acc;
      },
      {} as Record<string, string>,
    );

    res.json(settingsObject);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/settings
router.put('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const settingsData = req.body;

  if (typeof settingsData !== 'object' || settingsData === null) {
    res.status(400).json({ error: 'Invalid settings body' });
    return;
  }

  try {
    // Upsert each setting key-value pair
    for (const [key, value] of Object.entries(settingsData)) {
      // The Google Authenticator switch is only changed through Bossman → Security, which checks
      // a code first; a stale copy saved from the Settings page must not undo it.
      if (key === 'totpLoginEnabled') continue;
      const valStr = String(value);

      // onDuplicateKeyUpdate for upsert
      await db
        .insert(globalSettings)
        .values({ key, value: valStr })
        .onDuplicateKeyUpdate({ set: { value: valStr } });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error saving settings:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
