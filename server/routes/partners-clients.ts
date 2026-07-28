import { Router, Response } from 'express';
import { db } from '../db';
import { pages } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq } from 'drizzle-orm';

const router = Router();

function getParsedContentJson(page: any) {
  if (!page) return {};
  let content = page.content_json;
  if (typeof content === 'string') {
    try {
      content = JSON.parse(content);
    } catch {
      content = {};
    }
  }
  return content || {};
}

// ── PARTNERS API ──────────────────────────────────────────────────────────────
router.get('/partners', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);
    const content = getParsedContentJson(rows[0]);
    const items = content.partners?.items || [];
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch partners' });
  }
});

router.put('/partners', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { items } = req.body;
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);
    const content = getParsedContentJson(rows[0]);
    content.partners = {
      ...(content.partners || { label: 'Strategic Ecosystem', h2: 'Our Partners' }),
      items: Array.isArray(items) ? items : [],
    };
    await db
      .update(pages)
      .set({ content_json: JSON.stringify(content) })
      .where(eq(pages.slug, 'profile'));
    res.json({ success: true, items: content.partners.items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save partners' });
  }
});

// ── CLIENTS API ───────────────────────────────────────────────────────────────
router.get('/clients', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);
    const content = getParsedContentJson(rows[0]);
    const items = content.clients?.items || [];
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

router.put('/clients', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { items } = req.body;
    const rows = await db.select().from(pages).where(eq(pages.slug, 'profile')).limit(1);
    const content = getParsedContentJson(rows[0]);
    content.clients = {
      ...(content.clients || { label: 'Global Footprint', h2: 'Our Valued Clients' }),
      items: Array.isArray(items) ? items : [],
    };
    await db
      .update(pages)
      .set({ content_json: JSON.stringify(content) })
      .where(eq(pages.slug, 'profile'));
    res.json({ success: true, items: content.clients.items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save clients' });
  }
});

// ── COUNTRIES API ─────────────────────────────────────────────────────────────
router.get('/countries', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const rows = await db.select().from(pages).where(eq(pages.slug, 'home')).limit(1);
    const content = getParsedContentJson(rows[0]);
    const items = content.countries?.items || [];
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch countries' });
  }
});

router.put('/countries', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { items } = req.body;
    const cleanItems = Array.isArray(items) ? items : [];

    const slugs = ['home', 'about', 'profile'];
    for (const slug of slugs) {
      const rows = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
      if (rows.length > 0) {
        const content = getParsedContentJson(rows[0]);
        content.countries = {
          ...(content.countries || { label: 'Global Footprint', h2: 'Countries We Worked In' }),
          items: cleanItems,
        };
        await db
          .update(pages)
          .set({ content_json: JSON.stringify(content) })
          .where(eq(pages.slug, slug));
      }
    }

    res.json({ success: true, items: cleanItems });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save countries' });
  }
});

export default router;
