import { Router } from 'express';
import { db } from '../db';
import {
  pageViews,
  redirects,
  inquiries,
  linkIssues,
  pages,
  services,
  works,
  articles,
  jobs,
  media,
} from '../../src/db/schema';
import { gte, sql, desc, count, eq, and } from 'drizzle-orm';
import { requireAdmin } from '../middleware/auth';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();
const uuid = () => crypto.randomUUID();
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

function parseUserAgent(ua: string) {
  let device = 'Desktop';
  let os = 'Unknown';
  let browser = 'Unknown';

  const uaLower = ua.toLowerCase();

  // Detect Device
  if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(uaLower)) {
    device = 'Mobile';
  } else if (/ipad|tablet|playbook|silk/i.test(uaLower)) {
    device = 'Tablet';
  }

  // Detect OS
  if (/windows/i.test(uaLower)) {
    os = 'Windows';
  } else if (/iphone|ipad|ipod/i.test(uaLower)) {
    os = 'iOS';
  } else if (/android/i.test(uaLower)) {
    os = 'Android';
  } else if (/macintosh|mac os x/i.test(uaLower)) {
    os = 'macOS';
  } else if (/linux/i.test(uaLower)) {
    os = 'Linux';
  }

  // Detect Browser
  if (/edg/i.test(uaLower)) {
    browser = 'Edge';
  } else if (/opr|opera/i.test(uaLower)) {
    browser = 'Opera';
  } else if (/chrome|crios/i.test(uaLower)) {
    browser = 'Chrome';
  } else if (/safari/i.test(uaLower)) {
    browser = 'Safari';
  } else if (/firefox|fxios/i.test(uaLower)) {
    browser = 'Firefox';
  }

  return { device, os, browser };
}

// POST /api/analytics/track  — public, called from frontend on page load
router.post('/track', async (req, res) => {
  try {
    const { path: p, referrer, session_id, country, city } = req.body;
    if (!p) return res.status(400).json({ error: 'path required' });
    const user_agent = req.headers['user-agent']?.slice(0, 500) || '';
    const { device, os, browser } = parseUserAgent(user_agent);

    await db.insert(pageViews).values({
      id: uuid(),
      path: p.slice(0, 500),
      referrer: (referrer || '').slice(0, 500),
      session_id: (session_id || '').slice(0, 64),
      user_agent,
      country: (country || '').slice(0, 100) || null,
      city: (city || '').slice(0, 100) || null,
      device,
      browser,
      os,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to track' });
  }
});

// POST /api/analytics/broken  — public runtime beacon (broken img / failed nav)
// Upserts by (url, kind, source) and bumps hits so the table doesn't flood.
router.post('/broken', async (req, res) => {
  try {
    const { kind, url: rawUrl, source, status_code, found_on } = req.body || {};
    if (!rawUrl || !kind) return res.status(400).json({ error: 'kind and url required' });
    const url = String(rawUrl).slice(0, 500);
    const src = String(source || 'runtime').slice(0, 500);
    const existing = await db
      .select()
      .from(linkIssues)
      .where(and(eq(linkIssues.url, url), eq(linkIssues.kind, kind), eq(linkIssues.source, src)))
      .limit(1);
    if (existing[0]) {
      await db
        .update(linkIssues)
        .set({
          hits: (existing[0].hits || 0) + 1,
          status_code: status_code ?? existing[0].status_code,
        })
        .where(eq(linkIssues.id, existing[0].id));
    } else {
      await db.insert(linkIssues).values({
        id: uuid(),
        kind,
        url,
        source: src,
        status_code: status_code ?? null,
        found_on: found_on ?? null,
      });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to record broken resource' });
  }
});

// GET /api/bossman/analytics  — protected admin analytics endpoint
router.get('/admin', requireAdmin, async (req, res) => {
  try {
    const days = parseInt((req.query.days as string) || '30', 10);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Total page views in period
    const [totalRow] = await db
      .select({ total: count() })
      .from(pageViews)
      .where(gte(pageViews.created_at, since));

    // Unique sessions
    const [sessionsRow] = await db
      .select({ sessions: sql<number>`COUNT(DISTINCT session_id)` })
      .from(pageViews)
      .where(gte(pageViews.created_at, since));

    const totalSessions = Number(sessionsRow?.sessions ?? 0);

    // Bounce rate = sessions with exactly 1 page view / total sessions
    const [bounceRow] = await db.execute(sql`
      SELECT COUNT(*) AS bounced FROM (
        SELECT session_id, COUNT(*) AS c FROM page_views
        WHERE created_at >= ${since} AND session_id <> ''
        GROUP BY session_id
      ) t WHERE c = 1
    `);
    const bounced = Number((bounceRow as any)?.[0]?.bounced ?? (bounceRow as any)?.bounced ?? 0);

    // Conversions = inquiry submissions in the same window
    const [convRow] = await db
      .select({ conversions: count() })
      .from(inquiries)
      .where(gte(inquiries.created_at, since));
    const conversions = Number(convRow?.conversions ?? 0);

    // Top pages (top 10)
    const topPages = await db
      .select({ path: pageViews.path, views: count() })
      .from(pageViews)
      .where(gte(pageViews.created_at, since))
      .groupBy(pageViews.path)
      .orderBy(desc(count()))
      .limit(10);

    // Daily breakdown (last `days` days)
    const daily = await db
      .select({ date: sql<string>`DATE(created_at)`, views: count() })
      .from(pageViews)
      .where(gte(pageViews.created_at, since))
      .groupBy(sql`DATE(created_at)`)
      .orderBy(sql`DATE(created_at)`);

    // Top referrers
    const topReferrers = await db
      .select({ referrer: pageViews.referrer, count: count() })
      .from(pageViews)
      .where(gte(pageViews.created_at, since))
      .groupBy(pageViews.referrer)
      .orderBy(desc(count()))
      .limit(10);

    // Active redirects hit count
    const redirectStats = await db
      .select({
        from_path: redirects.from_path,
        to_path: redirects.to_path,
        hits: redirects.hits,
        status_code: redirects.status_code,
      })
      .from(redirects)
      .orderBy(desc(redirects.hits))
      .limit(10);

    res.json({
      total_views: totalRow?.total ?? 0,
      total_sessions: totalSessions,
      bounce_rate: totalSessions ? +((bounced / totalSessions) * 100).toFixed(1) : 0,
      conversions,
      conversion_rate: totalSessions ? +((conversions / totalSessions) * 100).toFixed(2) : 0,
      top_pages: topPages,
      daily,
      top_referrers: topReferrers,
      redirect_stats: redirectStats,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// DELETE /api/bossman/analytics  — clear all analytics tracking data
router.delete('/admin', requireAdmin, async (_req, res) => {
  try {
    await db.delete(pageViews);
    res.json({ ok: true, message: 'All analytics data cleared successfully' });
  } catch (err) {
    console.error('Failed to clear analytics:', err);
    res.status(500).json({ error: 'Failed to clear analytics data' });
  }
});

// ── Link / image audit helpers ────────────────────────────────────────────────

type Candidate = { kind: 'image' | 'link'; url: string; source: string };

async function checkUrl(url: string): Promise<{ ok: boolean; status?: number; reason?: string }> {
  if (!url) return { ok: true };
  // Relative uploads → filesystem check
  if (url.startsWith('/uploads/')) {
    const filePath = path.join(UPLOADS_DIR, url.replace(/^\/uploads\//, ''));
    try {
      await fs.promises.stat(filePath);
      return { ok: true };
    } catch {
      return { ok: false, reason: 'file missing on disk' };
    }
  }
  // Absolute external URL → HEAD request
  if (/^https?:\/\//i.test(url)) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      const r = await fetch(url, { method: 'HEAD', signal: ctrl.signal });
      clearTimeout(t);
      return { ok: r.ok, status: r.status };
    } catch {
      // Network/timeout — can't verify, treat as inconclusive (not broken)
      return { ok: true, reason: 'unreachable for HEAD check' };
    }
  }
  // Other relative paths (e.g. og-image.png at root, /services/foo) — assume ok
  return { ok: true };
}

function pushImg(cands: Candidate[], url: any, source: string) {
  if (url && typeof url === 'string' && url.trim())
    cands.push({ kind: 'image', url: url.trim(), source });
}
function pushLink(cands: Candidate[], url: any, source: string) {
  if (url && typeof url === 'string' && url.trim())
    cands.push({ kind: 'link', url: url.trim(), source });
}

// GET /api/bossman/analytics/link-audit — scan stored content for broken resources
router.get('/link-audit', requireAdmin, async (_req, res) => {
  try {
    const cands: Candidate[] = [];

    // Pages
    (await db.select().from(pages)).forEach((p) => {
      pushImg(cands, p.og_image, `page:${p.slug}`);
      pushLink(cands, p.canonical_url, `page:${p.slug}`);
    });
    // Services
    (await db.select().from(services)).forEach((s) => {
      pushImg(cands, s.hero_img, `service:${s.slug}`);
      pushImg(cands, s.og_image, `service:${s.slug}`);
      pushLink(cands, s.canonical_url, `service:${s.slug}`);
    });
    // Works
    (await db.select().from(works)).forEach((w) => {
      pushImg(cands, w.image, `work:${w.slug}`);
      pushImg(cands, w.og_image, `work:${w.slug}`);
      pushLink(cands, w.canonical_url, `work:${w.slug}`);
    });
    // Articles
    (await db.select().from(articles)).forEach((a) => {
      pushImg(cands, a.image, `article:${a.slug}`);
      pushImg(cands, a.og_image, `article:${a.slug}`);
      pushLink(cands, a.canonical_url, `article:${a.slug}`);
    });
    // Jobs
    (await db.select().from(jobs)).forEach((j) => {
      pushImg(cands, j.og_image, `job:${j.slug}`);
      pushLink(cands, j.canonical_url, `job:${j.slug}`);
    });
    // Media library
    (await db.select().from(media)).forEach((m) => {
      pushImg(cands, m.url, `media:${m.file_name}`);
    });
    // Redirect targets
    (await db.select().from(redirects)).forEach((r) => {
      pushLink(cands, r.to_path, `redirect:${r.from_path}`);
    });

    // Dedupe by url+kind+source
    const seen = new Set<string>();
    const uniq = cands.filter((c) => {
      const k = `${c.kind}|${c.url}|${c.source}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

    const brokenImages: any[] = [];
    const brokenLinks: any[] = [];
    for (const c of uniq) {
      const r = await checkUrl(c.url);
      if (!r.ok) {
        const row = { ...c, status: r.status ?? null, reason: r.reason ?? null };
        (c.kind === 'image' ? brokenImages : brokenLinks).push(row);
      }
    }

    // Runtime-caught issues (from POST /broken)
    const runtime = await db.select().from(linkIssues).orderBy(desc(linkIssues.hits)).limit(100);

    res.json({
      total_checked: uniq.length,
      broken_images: brokenImages,
      broken_links: brokenLinks,
      runtime_hits: runtime,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to run link audit' });
  }
});

export default router;
