import { Router, Request, Response } from 'express';
import { validateLead, isHoneypotTriggered, type LeadPayload } from '../../src/app/lib/leads';
import { renderLeadEmail } from '../lib/renderLeadEmail';
import { verifyTurnstile } from '../lib/turnstile';
import { db } from '../db';
import { inquiries, navigationLinks, globalSettings, pages, products } from '../../src/db/schema';
import { techStack, works, articles, jobs, services, testimonials } from '../../src/db/schema';
import { eq, asc } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

// GET /api/navigation
router.get('/navigation', async (req: Request, res: Response) => {
  try {
    const results = await db
      .select()
      .from(navigationLinks)
      .where(eq(navigationLinks.is_active, true))
      .orderBy(asc(navigationLinks.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching dynamic navigation:', error);
    res.status(500).json({ error: 'Failed to fetch navigation links' });
  }
});

// GET /api/settings
router.get('/settings', async (req: Request, res: Response) => {
  try {
    const results = await db.select().from(globalSettings);
    const settingsMap = results.reduce(
      (acc, row) => {
        acc[row.key] = row.value;
        return acc;
      },
      {} as Record<string, string>,
    );
    res.json(settingsMap);
  } catch (error) {
    console.error('Error fetching global settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// GET /api/pages/:slug
router.get('/pages/:slug', async (req: Request, res: Response): Promise<void> => {
  const { slug } = req.params;
  try {
    const pageResult = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
    const page = pageResult[0];

    if (!page) {
      res.status(404).json({ error: 'Page not found' });
      return;
    }

    let parsedContent = page.content_json;
    if (typeof parsedContent === 'string') {
      try {
        parsedContent = JSON.parse(parsedContent);
      } catch (e) {
        console.error(`Error parsing content_json for page ${slug}:`, e);
      }
    }

    res.json({
      ...page,
      content_json: parsedContent || {},
    });
  } catch (error) {
    console.error('Error fetching page content:', error);
    res.status(500).json({ error: 'Failed to fetch page data' });
  }
});

// GET /api/tech-stack
router.get('/tech-stack', async (_req: Request, res: Response) => {
  try {
    const results = await db
      .select()
      .from(techStack)
      .where(eq(techStack.is_active, true))
      .orderBy(asc(techStack.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching tech stack:', error);
    res.status(500).json({ error: 'Failed to fetch tech stack' });
  }
});

// GET /api/services
router.get('/services', async (_req: Request, res: Response) => {
  try {
    const results = await db
      .select()
      .from(services)
      .where(eq(services.is_active, true))
      .orderBy(asc(services.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

// GET /api/services/:slug
router.get('/services/:slug', async (req: Request, res: Response): Promise<void> => {
  const { slug } = req.params;
  try {
    const result = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
    if (!result[0]) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    res.json(result[0]);
  } catch (error) {
    console.error('Error fetching service:', error);
    res.status(500).json({ error: 'Failed to fetch service' });
  }
});

// GET /api/works
router.get('/works', async (_req: Request, res: Response) => {
  try {
    const results = await db
      .select()
      .from(works)
      .where(eq(works.is_active, true))
      .orderBy(asc(works.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching works:', error);
    res.status(500).json({ error: 'Failed to fetch works' });
  }
});

// GET /api/articles
router.get('/articles', async (_req: Request, res: Response) => {
  try {
    const results = await db
      .select()
      .from(articles)
      .where(eq(articles.is_active, true))
      .orderBy(asc(articles.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

// GET /api/jobs
router.get('/jobs', async (_req: Request, res: Response) => {
  try {
    const { clearLegacyJobsOnStartup } = await import('./jobs');
    await clearLegacyJobsOnStartup();
    const results = await db
      .select()
      .from(jobs)
      .where(eq(jobs.is_active, true))
      .orderBy(asc(jobs.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// GET /api/products
router.get('/products', async (req: Request, res: Response) => {
  try {
    const { ensureProductsSeeded } = await import('./products');
    await ensureProductsSeeded();
    const results = await db.select().from(products).where(eq(products.is_active, true));
    const formatted = results.map((p) => ({
      ...p,
      features_json:
        typeof p.features_json === 'string' ? JSON.parse(p.features_json) : p.features_json,
    }));
    res.json(formatted);
  } catch (error) {
    console.error('Error fetching dynamic products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/testimonials
router.get('/testimonials', async (_req: Request, res: Response) => {
  try {
    const results = await db
      .select()
      .from(testimonials)
      .where(eq(testimonials.is_active, true))
      .orderBy(asc(testimonials.order_index));
    res.json(results);
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    res.status(500).json({ error: 'Failed to fetch testimonials' });
  }
});

// POST /api/contact
router.post('/contact', async (req: Request, res: Response): Promise<void> => {
  const payload = req.body as LeadPayload;

  if (isHoneypotTriggered(payload)) {
    res.json({ ok: true });
    return;
  }

  const v = validateLead(payload);
  if (!v.ok) {
    res.status(422).json({ ok: false, errors: v.errors });
    return;
  }

  try {
    const sRows = await db.select().from(globalSettings);
    const cfg: Record<string, string> = {};
    sRows.forEach((r) => {
      cfg[r.key] = r.value;
    });

    const isTurnstileActive = cfg.turnstileEnabled === '1' || cfg.turnstileEnabled === 'true';
    if (isTurnstileActive) {
      const turnstileSecret = cfg.turnstileSecretKey || process.env.TURNSTILE_SECRET_KEY;
      if (!turnstileSecret) {
        // Fail closed: never fall back to Cloudflare's public always-pass test key.
        // Turnstile is marked "enabled" but has no secret configured — reject rather
        // than silently accepting every submission as human-verified.
        console.error('[SECURITY] Turnstile is enabled but no secret key is configured');
        res.status(500).json({ ok: false, error: 'Spam protection is misconfigured' });
        return;
      }

      const ip = req.ip || undefined;
      const isHuman = await verifyTurnstile(payload.token, turnstileSecret, ip);

      if (!isHuman) {
        res.status(403).json({ ok: false, error: 'Spam check failed' });
        return;
      }
    }

    const inquiryId = crypto.randomUUID();
    await db.insert(inquiries).values({
      id: inquiryId,
      type: payload.source || 'contact',
      payload_json: {
        name: payload.name,
        email: payload.email,
        phone: payload.phone || null,
        company: payload.company || null,
        service: payload.service || null,
        budget: payload.budget || null,
        message: payload.message,
      },
      status: 'new',
    });

    // SMTP settings (DB) override env vars — admin → Settings → SMTP tab.
    // smtpPassword = provider API key, smtpFromEmail = from, contactEmail = recipient.

    const resendApiKey = cfg.smtpPassword || process.env.RESEND_API_KEY;
    const resendFrom =
      cfg.smtpFromEmail || process.env.RESEND_FROM || 'Zaynco Leads <leads@zaynco.com>';
    // Career applications route to a dedicated address when configured.
    const resendTo =
      payload.source === 'career' && cfg.careersNotifyEmail
        ? cfg.careersNotifyEmail
        : cfg.contactEmail || process.env.RESEND_TO || 'hello@zaynco.com';

    if (resendApiKey && resendApiKey !== 're_xxxxxxxxxxxx') {
      const { subject, html, text } = renderLeadEmail(v.value);

      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: resendTo,
          reply_to: v.value.email,
          subject,
          html,
          text,
        }),
      });

      if (!emailRes.ok) {
        const errorDetail = await emailRes.text();
        console.error('Resend email delivery failed:', emailRes.status, errorDetail);
      }
    } else {
      console.log('✉️ (Dev Mode) Lead received but Resend API Key is missing. Recorded in CRM.');
    }

    res.json({ ok: true });
  } catch (error) {
    console.error('Error submitting lead/inquiry:', error);
    res.status(500).json({ ok: false, error: 'Internal Server Error' });
  }
});

export default router;
