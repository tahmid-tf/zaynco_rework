import { Router, Request, Response } from 'express';
import { db } from '../db';
import { articleComments, blockedCommenters, globalSettings } from '../../src/db/schema';
import { eq, and, asc, desc, sql } from 'drizzle-orm';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import * as crypto from 'crypto';

const router = Router();

// Helper to normalize and clean IP
function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const list = typeof forwarded === 'string' ? forwarded.split(',') : forwarded;
    return list[0].trim();
  }
  return req.socket.remoteAddress || req.ip || '127.0.0.1';
}

// SPAM words list
const SPAM_KEYWORDS = [
  'casino',
  'viagra',
  'cialis',
  'porn',
  'sex',
  'escort',
  'dating',
  'backlink',
  'seo agency',
  'invest money',
  'binary options',
  'cryptocurrency',
  'bitcoin',
  'earn money',
  'work from home',
  'free cash',
  'whatsapp number',
  'fast loan',
  'payday loan',
  'increase traffic',
  'buy rank',
];

function detectSpam(text: string, email: string): boolean {
  const content = text.toLowerCase();

  // 1. Check for spam keywords
  for (const word of SPAM_KEYWORDS) {
    if (content.includes(word)) return true;
  }

  // 2. Check for suspicious amount of links
  const linkMatches = content.match(/https?:\/\//g) || [];
  if (linkMatches.length > 2) return true;

  const htmlMatches = content.match(/href=/g) || [];
  if (htmlMatches.length > 0) return true;

  // 3. Suspicious email domain TLDs
  if (
    email.endsWith('.xyz') ||
    email.endsWith('.top') ||
    email.endsWith('.bid') ||
    email.endsWith('.ru')
  ) {
    return true;
  }

  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC ENDPOINTS (No authentication)
// ─────────────────────────────────────────────────────────────────────────────

// 1. GET Comments for an article (Approved only)
router.get('/public/:slug', async (req: Request, res: Response): Promise<void> => {
  const { slug } = req.params;
  try {
    const results = await db
      .select()
      .from(articleComments)
      .where(and(eq(articleComments.articleSlug, slug), eq(articleComments.status, 'approved')))
      .orderBy(asc(articleComments.createdAt));

    res.json(results);
  } catch (error) {
    console.error('Error loading comments:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 2. POST comment on an article (Submit with Turnstile verification)
router.post('/public/:slug', async (req: Request, res: Response): Promise<void> => {
  const { slug } = req.params;
  const { authorName, authorEmail, commentText, parentId, turnstileToken } = req.body;
  const ipAddress = getClientIp(req);

  if (!authorName || !authorEmail || !commentText) {
    res.status(400).json({ error: 'Name, email, and comment are required.' });
    return;
  }

  try {
    // A. Check if IP or email is blocked
    const blocks = await db.select().from(blockedCommenters);
    const isBlocked = blocks.some(
      (b) =>
        (b.type === 'ip' && b.value === ipAddress) ||
        (b.type === 'email' && b.value.toLowerCase() === authorEmail.toLowerCase()),
    );

    if (isBlocked) {
      // Return a generic success to discourage brute-forcing/bypass analysis
      res.json({
        success: true,
        status: 'pending',
        msg: 'Thank you! Your comment is awaiting moderation.',
      });
      return;
    }

    // B. Validate Turnstile token if enabled in Settings
    const sRows = await db.select().from(globalSettings);
    const cfg: Record<string, string> = {};
    sRows.forEach((r) => {
      cfg[r.key] = r.value;
    });

    if (cfg.turnstileEnabled === '1' || cfg.turnstileEnabled === 'true') {
      if (!turnstileToken) {
        res.status(400).json({ error: 'Security CAPTCHA verification is required.' });
        return;
      }

      const secretKey = cfg.turnstileSecretKey || process.env.VITE_TURNSTILE_SECRET_KEY || '';
      const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret: secretKey, response: turnstileToken, remoteip: ipAddress }),
      });

      const outcome = (await response.json()) as { success: boolean };
      if (!outcome.success) {
        res.status(400).json({ error: 'Security CAPTCHA verification failed. Please try again.' });
        return;
      }
    }

    // C. Spam Detection
    let status = 'pending';
    if (detectSpam(commentText, authorEmail)) {
      status = 'spam';
    }

    // D. Insert Comment
    const commentId = crypto.randomUUID();
    await db.insert(articleComments).values({
      id: commentId,
      articleSlug: slug,
      authorName,
      authorEmail,
      commentText,
      ipAddress,
      status,
      parentId: parentId || null,
      isAdminReply: false,
    });

    res.json({
      success: true,
      status,
      msg:
        status === 'spam'
          ? 'Thank you! Your comment is queued.'
          : 'Thank you! Your comment has been submitted for moderation.',
    });
  } catch (error) {
    console.error('Error posting comment:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN ENDPOINTS (Protected)
// ─────────────────────────────────────────────────────────────────────────────

// 3. GET all comments for moderation
router.get(
  '/admin',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { status } = req.query; // 'pending' | 'approved' | 'rejected' | 'spam'
    try {
      let query = db.select().from(articleComments);
      if (status) {
        // @ts-ignore
        query = query.where(eq(articleComments.status, status as string));
      }
      const results = await query.orderBy(desc(articleComments.createdAt));
      res.json(results);
    } catch (error) {
      console.error('Error loading admin comments:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// 4. PUT update status (Approve / Reject / Mark as Spam)
router.put(
  '/admin/:id/status',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const { status } = req.body; // 'approved' | 'rejected' | 'spam' | 'pending'

    if (!['approved', 'rejected', 'spam', 'pending'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    try {
      await db.update(articleComments).set({ status }).where(eq(articleComments.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error('Error updating status:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// 5. POST Admin Reply
router.post(
  '/admin/:id/reply',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const { commentText } = req.body;
    const ipAddress = getClientIp(req);

    if (!commentText) {
      res.status(400).json({ error: 'Reply text is required' });
      return;
    }

    try {
      // Fetch the parent comment to get slug
      const parents = await db
        .select()
        .from(articleComments)
        .where(eq(articleComments.id, id))
        .limit(1);
      const parent = parents[0];
      if (!parent) {
        res.status(404).json({ error: 'Parent comment not found' });
        return;
      }

      const replyId = crypto.randomUUID();
      await db.insert(articleComments).values({
        id: replyId,
        articleSlug: parent.articleSlug,
        authorName: 'Zaynco Admin',
        authorEmail: 'admin@zaynco.com',
        commentText,
        ipAddress,
        status: 'approved',
        parentId: id,
        isAdminReply: true,
      });

      res.json({ success: true, id: replyId });
    } catch (error) {
      console.error('Error adding admin reply:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// 6. POST Block Commenter
router.post(
  '/admin/block',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { type, value, reason } = req.body; // type: 'ip' | 'email'

    if (!type || !value) {
      res.status(400).json({ error: 'Type and value are required' });
      return;
    }

    try {
      const blockId = crypto.randomUUID();
      await db.insert(blockedCommenters).values({
        id: blockId,
        type,
        value,
        reason: reason || 'Manual block by administrator',
      });

      // If marked as spam/blocked, also mark all their existing comments as spam/rejected automatically
      if (type === 'ip') {
        await db
          .update(articleComments)
          .set({ status: 'spam' })
          .where(eq(articleComments.ipAddress, value));
      } else if (type === 'email') {
        await db
          .update(articleComments)
          .set({ status: 'spam' })
          .where(eq(articleComments.authorEmail, value));
      }

      res.json({ success: true, id: blockId });
    } catch (error) {
      console.error('Error blocking commenter:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// 7. GET Blocked Commenters
router.get(
  '/admin/blocked',
  requireAdmin,
  async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const results = await db
        .select()
        .from(blockedCommenters)
        .orderBy(desc(blockedCommenters.createdAt));
      res.json(results);
    } catch (error) {
      console.error('Error loading blocked list:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

// 8. DELETE Unblock Commenter
router.delete(
  '/admin/blocked/:id',
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    try {
      await db.delete(blockedCommenters).where(eq(blockedCommenters.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error('Error unblocking commenter:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },
);

export default router;
