import express from 'express';
import compression from 'compression';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import * as dotenv from 'dotenv';
import { db } from './db';
import { redirects, globalSettings, articles } from '../src/db/schema';
import { eq, and } from 'drizzle-orm';

// Import routes
import authRoutes from './routes/auth';
import settingsRoutes from './routes/settings';
import navigationRoutes from './routes/navigation';
import pagesRoutes from './routes/pages';
import productsRoutes, { ensureProductsSeeded } from './routes/products';
import inquiriesRoutes from './routes/inquiries';
import mediaRoutes from './routes/media';
import servicesRoutes, { ensureServicesSeeded } from './routes/services';
import techStackRoutes from './routes/tech-stack';
import worksRoutes from './routes/works';
import articlesRoutes from './routes/articles';
import jobsRoutes from './routes/jobs';
import publicRoutes from './routes/public';
import redirectsRoutes from './routes/redirects';
import analyticsRoutes from './routes/analytics';
import seoRoutes from './routes/seo';
import commentsRoutes from './routes/comments';
import categoriesRoutes from './routes/categories';
import testimonialsRoutes from './routes/testimonials';
import partnersClientsRoutes, { ensurePartnersClientsCountriesSeeded } from './routes/partners-clients';

import { rateLimit } from 'express-rate-limit';

dotenv.config({ path: '.dev.vars' });
dotenv.config();

// Strict JWT secret validation: no environment may fall back to a hardcoded secret.
if (!process.env.JWT_SECRET) {
  console.error(
    'CRITICAL ERROR: JWT_SECRET environment variable is missing! Exiting to prevent security failure.',
  );
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');

// Enable Gzip / Deflate HTTP response compression (reduces payload sizes by ~70%)
app.use(
  compression({
    filter: (req, res) => {
      if (req.headers['x-no-compression']) return false;
      return compression.filter(req, res);
    },
    level: 6,
  }),
);

// Enforce HTTPS in production
if (process.env.NODE_ENV === 'production') {
  app.enable('trust proxy');
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}

const PORT = process.env.PORT || 3001;

// Define rate limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 requests per window
  message: { error: 'Too many authentication attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3000, // High ceiling for public site navigation & asset loading
  message: { error: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173', // Vite dev server default port
    'https://zaynco.com',
    'https://www.zaynco.com',
    'https://zsnew.zaynco.com',
  ];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      // Fail closed: only an explicit 'development' NODE_ENV loosens this check.
      // Relying on "not equal to production" would open CORS to any origin
      // whenever NODE_ENV is unset or misconfigured on a deploy host.
      if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
        return callback(null, true);
      }
      return callback(new Error('CORS Policy block: Origin not allowed'), false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
// Middleware to recursively rewrite absolute /uploads/ URLs to relative paths
app.use((req, res, next) => {
  const originalJson = res.json;
  res.json = function (body) {
    const cleanUrl = (str: string): string => {
      return str.replace(/https?:\/\/[^\/]+\/uploads\//g, '/uploads/');
    };
    const cleanObj = (obj: any): any => {
      if (typeof obj === 'string') {
        return cleanUrl(obj);
      }
      if (Array.isArray(obj)) {
        return obj.map(cleanObj);
      }
      if (obj !== null && typeof obj === 'object') {
        const newObj: any = {};
        for (const key in obj) {
          if (Object.prototype.hasOwnProperty.call(obj, key)) {
            newObj[key] = cleanObj(obj[key]);
          }
        }
        return newObj;
      }
      return obj;
    };
    return originalJson.call(this, cleanObj(body));
  };
  next();
});

// Dynamic security headers middleware
app.use(async (req, res, next) => {
  try {
    const sRows = await db.select().from(globalSettings);
    const cfg: Record<string, string> = {};
    sRows.forEach((r) => {
      cfg[r.key] = r.value;
    });

    // Default to ON: these headers should protect the site out of the box,
    // not only after someone remembers to flip a setting in the admin UI.
    // Explicit '0'/'false' in Settings still lets an admin opt out.
    if (cfg.secHeadersEnabled !== '0' && cfg.secHeadersEnabled !== 'false') {
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      res.setHeader('X-XSS-Protection', '1; mode=block');

      if (cfg.secHstsEnabled !== '0' && cfg.secHstsEnabled !== 'false') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
      }

      if (cfg.secCspEnabled !== '0' && cfg.secCspEnabled !== 'false') {
        // Broad CSP allowing Cloudflare Turnstile, Cloudflare Insights & GTM
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'self' http://localhost:3001 http://localhost:3000; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com https://static.cloudflareinsights.com https://www.googletagmanager.com https://*.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https: http:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https: http: ws: wss:; frame-src 'self' https://challenges.cloudflare.com https://www.canva.com https://*.canva.com https://*.canva.cn;",
        );
      }
    }
  } catch (error) {
    console.error('Error applying security headers:', error);
  }
  next();
});

app.use(express.json());

// Helper function to attach Expires and Cache-Control headers for browser caching & performance
const attachCacheAndExpiresHeaders = (
  res: express.Response,
  filePath: string,
  maxAgeMs: number = 31536000000,
) => {
  if (filePath.endsWith('.html')) {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.setHeader('Expires', '0');
  } else {
    const expiresDate = new Date(Date.now() + maxAgeMs).toUTCString();
    res.setHeader('Expires', expiresDate);
    res.setHeader('Cache-Control', `public, max-age=${Math.floor(maxAgeMs / 1000)}, immutable`);
  }
};

// Serve uploaded media statically with Expires & Cache-Control headers for fast mobile loading
app.use(
  '/uploads',
  express.static(path.join(process.cwd(), 'uploads'), {
    maxAge: '30d',
    setHeaders: (res, filePath) => {
      attachCacheAndExpiresHeaders(res, filePath, 30 * 24 * 60 * 60 * 1000);
    },
  }),
);
app.use(
  express.static(path.join(process.cwd(), 'public'), {
    maxAge: '7d',
    setHeaders: (res, filePath) => {
      attachCacheAndExpiresHeaders(res, filePath, 7 * 24 * 60 * 60 * 1000);
    },
  }),
);

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Admin Authentication Route with rate limiting in production
if (process.env.NODE_ENV === 'production') {
  app.use('/api/bossman/auth', authLimiter, authRoutes);
} else {
  app.use('/api/bossman/auth', authRoutes);
}

// Admin Dashboard Protected Routes
app.use('/api/bossman/settings', settingsRoutes);
app.use('/api/bossman/navigation', navigationRoutes);
app.use('/api/bossman/pages', pagesRoutes);
app.use('/api/bossman/products', productsRoutes);
app.use('/api/bossman/inquiries', inquiriesRoutes);
app.use('/api/bossman/media', mediaRoutes);
app.use('/api/bossman/services', servicesRoutes);
app.use('/api/bossman/tech-stack', techStackRoutes);
app.use('/api/bossman/works', worksRoutes);
app.use('/api/bossman/articles', articlesRoutes);
app.use('/api/bossman/jobs', jobsRoutes);
app.use('/api/bossman/redirects', redirectsRoutes);
app.use('/api/bossman/analytics', analyticsRoutes);
app.use('/api/bossman/seo', seoRoutes);
app.use('/api/bossman', partnersClientsRoutes);

// Public API Rate Limiting in production
if (process.env.NODE_ENV === 'production') {
  app.use('/api', apiLimiter);
}

// Public analytics tracking
app.use('/api/analytics', analyticsRoutes);

// Public APIs (Contact submissions, etc.)
app.use('/api', publicRoutes);
app.use('/api/bossman/testimonials', testimonialsRoutes);
app.use('/api/comments', commentsRoutes);
app.use('/api/categories', categoriesRoutes);

// 301/302 Redirect middleware — runs before SPA fallback
app.use(async (req, res, next) => {
  // Only handle GET requests that don't start with /api
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  try {
    const rows = await db
      .select()
      .from(redirects)
      .where(and(eq(redirects.from_path, req.path), eq(redirects.is_active, true)))
      .limit(1);
    if (rows[0]) {
      // Increment hit counter (fire-and-forget)
      db.update(redirects)
        .set({ hits: (rows[0].hits || 0) + 1 })
        .where(eq(redirects.id, rows[0].id))
        .catch(console.error);
      return res.redirect(rows[0].status_code, rows[0].to_path);
    }
  } catch {
    // If DB fails, just continue to serve the SPA
  }
  next();
});

import fs from 'fs';
import * as crypto from 'crypto';
import { articles, works, services, redirects, globalSettings } from '../src/db/schema';

const DEFAULT_301_REDIRECTS = [
  { from_path: '/portfolio', to_path: '/works', status_code: 301 },
  { from_path: '/portfolio/', to_path: '/works', status_code: 301 },
  { from_path: '/services/bulk-sms-and-emails', to_path: '/services', status_code: 301 },
  { from_path: '/services/bulk-sms-and-emails/', to_path: '/services', status_code: 301 },
  { from_path: '/services/bulk-sms', to_path: '/services', status_code: 301 },
  { from_path: '/services/bulk-sms/', to_path: '/services', status_code: 301 },
  { from_path: '/sysops', to_path: '/services/web-development', status_code: 301 },
  { from_path: '/sysops/', to_path: '/services/web-development', status_code: 301 },
  { from_path: '/contact-us', to_path: '/contact', status_code: 301 },
  { from_path: '/contact-us/', to_path: '/contact', status_code: 301 },
  { from_path: '/about-us', to_path: '/about', status_code: 301 },
  { from_path: '/about-us/', to_path: '/about', status_code: 301 },
  { from_path: '/our-team', to_path: '/about', status_code: 301 },
  { from_path: '/our-team/', to_path: '/about', status_code: 301 },
  { from_path: '/privacy-policy', to_path: '/privacy', status_code: 301 },
  { from_path: '/privacy-policy/', to_path: '/privacy', status_code: 301 },
  { from_path: '/terms-and-conditions', to_path: '/terms', status_code: 301 },
  { from_path: '/terms-and-conditions/', to_path: '/terms', status_code: 301 },
];

export async function ensure301RedirectsSeeded() {
  try {
    for (const redir of DEFAULT_301_REDIRECTS) {
      const existing = await db
        .select()
        .from(redirects)
        .where(eq(redirects.from_path, redir.from_path))
        .limit(1);
      if (existing.length === 0) {
        await db.insert(redirects).values({
          id: crypto.randomUUID(),
          from_path: redir.from_path,
          to_path: redir.to_path,
          status_code: redir.status_code,
          is_active: true,
          hits: 0,
        });
      }
    }
  } catch (err) {
    console.error('Failed to seed 301 redirects:', err);
  }
}

async function getSeoMetadataForPath(reqPath: string): Promise<{
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  schemaJson?: any;
  bodyContent?: string;
} | null> {
  try {
    if (reqPath.startsWith('/articles/')) {
      const slugOrId = reqPath.replace('/articles/', '').trim();
      if (slugOrId) {
        const rows = await db.select().from(articles).where(eq(articles.slug, slugOrId)).limit(1);
        const item = rows[0] || (await db.select().from(articles).where(eq(articles.id, slugOrId)).limit(1))[0];
        if (item) {
          const canonical = item.canonical_url || `https://zaynco.com/articles/${item.slug}`;
          return {
            title: item.seo_title || `${item.title} | Zaynco Solution`,
            description: item.seo_desc || item.excerpt,
            ogTitle: item.og_title || item.seo_title || item.title,
            ogDescription: item.og_desc || item.seo_desc || item.excerpt,
            ogImage: item.og_image || item.image,
            canonicalUrl: canonical,
            schemaJson: {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: item.title,
              description: item.excerpt,
              image: item.image,
              author: { '@type': 'Organization', name: item.author || 'Zaynco Solution' },
              publisher: { '@type': 'Organization', name: 'Zaynco Solution', url: 'https://zaynco.com' },
              mainEntityOfPage: canonical,
            },
            bodyContent: `<h1>${item.title}</h1><p>${item.excerpt}</p><div>${item.content_html || ''}</div>`,
          };
        }
      }
    }

    if (reqPath.startsWith('/works/')) {
      const slugOrId = reqPath.replace('/works/', '').trim();
      if (slugOrId) {
        const rows = await db.select().from(works).where(eq(works.slug, slugOrId)).limit(1);
        const item = rows[0] || (await db.select().from(works).where(eq(works.id, slugOrId)).limit(1))[0];
        if (item) {
          const canonical = item.canonical_url || `https://zaynco.com/works/${item.slug}`;
          return {
            title: item.seo_title || `${item.title} Case Study | Zaynco Solution`,
            description: item.seo_desc || item.subtitle,
            ogTitle: item.og_title || item.seo_title || item.title,
            ogDescription: item.og_desc || item.seo_desc || item.subtitle,
            ogImage: item.og_image || item.image,
            canonicalUrl: canonical,
            schemaJson: {
              '@context': 'https://schema.org',
              '@type': 'CreativeWork',
              name: item.title,
              description: item.subtitle,
              image: item.image,
              creator: { '@type': 'Organization', name: 'Zaynco Solution', url: 'https://zaynco.com' },
              mainEntityOfPage: canonical,
            },
            bodyContent: `<h1>${item.title}</h1><p>${item.subtitle}</p><div>${item.challenge || ''}${item.solution || ''}</div>`,
          };
        }
      }
    }

    if (reqPath.startsWith('/services/')) {
      const slug = reqPath.replace('/services/', '').trim();
      if (slug) {
        const rows = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
        const item = rows[0];
        if (item) {
          const canonical = `https://zaynco.com/services/${item.slug}`;
          return {
            title: item.seo_title || `${item.title} | Zaynco Solution`,
            description: item.seo_desc || item.subtitle,
            ogTitle: item.og_title || item.seo_title || item.title,
            ogDescription: item.og_desc || item.seo_desc || item.subtitle,
            canonicalUrl: canonical,
            schemaJson: {
              '@context': 'https://schema.org',
              '@type': 'Service',
              name: item.title,
              description: item.subtitle,
              provider: { '@type': 'Organization', name: 'Zaynco Solution', url: 'https://zaynco.com' },
            },
            bodyContent: `<h1>${item.title}</h1><p>${item.subtitle}</p><p>${item.short_desc || ''}</p>`,
          };
        }
      }
    }
  } catch (err) {
    console.error('Failed to resolve SEO metadata:', err);
  }
  return null;
}

// Serve SPA in production (compiled React frontend build)
if (process.env.NODE_ENV === 'production') {
  app.use(
    express.static(path.join(process.cwd(), 'dist'), {
      maxAge: '1y',
      immutable: true,
      setHeaders: (res, filePath) => {
        attachCacheAndExpiresHeaders(res, filePath, 365 * 24 * 60 * 60 * 1000);
      },
    }),
  );

  app.get('*splat', async (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }

    const isMissingUpload = req.path.startsWith('/uploads');

    const htmlPath = path.join(process.cwd(), 'dist/index.html');
    if (!fs.existsSync(htmlPath)) {
      return res.status(404).send('Page Not Found');
    }

    if (isMissingUpload) {
      res.status(404);
    }

    try {
      let html = fs.readFileSync(htmlPath, 'utf-8');
      const seo = await getSeoMetadataForPath(req.path);

      if (seo) {
        if (seo.title) {
          html = html.replace(/<title>.*?<\/title>/i, `<title>${seo.title}</title>`);
        }
        if (seo.description) {
          html = html.replace(
            /<meta name="description" content=".*?"\/?>/i,
            `<meta name="description" content="${seo.description}">`,
          );
        }
        if (seo.ogTitle) {
          html = html.replace(
            /<meta property="og:title" content=".*?"\/?>/i,
            `<meta property="og:title" content="${seo.ogTitle}">`,
          );
        }
        if (seo.ogDescription) {
          html = html.replace(
            /<meta property="og:description" content=".*?"\/?>/i,
            `<meta property="og:description" content="${seo.ogDescription}">`,
          );
        }
        if (seo.ogImage) {
          html = html.replace(
            /<meta property="og:image" content=".*?"\/?>/i,
            `<meta property="og:image" content="${seo.ogImage}">`,
          );
        }
        if (seo.canonicalUrl) {
          html = html.replace(
            /<link rel="canonical" href=".*?"\/?>/i,
            `<link rel="canonical" href="${seo.canonicalUrl}">`,
          );
        }
        if (seo.schemaJson) {
          html = html.replace(
            '</head>',
            `<script type="application/ld+json">${JSON.stringify(seo.schemaJson)}</script></head>`,
          );
        }
        if (seo.bodyContent) {
          html = html.replace(
            '<div id="root"></div>',
            `<div id="root"></div><div id="seo-pre-rendered" style="display:none;">${seo.bodyContent}</div>`,
          );
        }
      }
      res.send(html);
    } catch {
      res.sendFile(htmlPath);
    }
  });
}

// Fallback 404 handler for missing uploads or unhandled routes
app.use((req: express.Request, res: express.Response) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Endpoint not found' });
  }
  const htmlPath = path.join(process.cwd(), 'dist/index.html');
  if (fs.existsSync(htmlPath)) {
    return res.status(404).sendFile(htmlPath);
  }
  res.status(404).send('404 - Page Not Found');
});

// Custom Global Error Handler to prevent stack trace leaks in production
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Server Error:', err);
  const isProduction = process.env.NODE_ENV === 'production';
  res.status(500).json({
    error: 'Internal Server Error',
    ...(isProduction ? {} : { message: err.message, stack: err.stack }),
  });
});

// Unhandled Promise Rejections & Uncaught Exceptions process safety
process.on('unhandledRejection', (reason, promise) => {
  console.error('CRITICAL: Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('CRITICAL: Uncaught Exception thrown:', error);
  process.exit(1);
});

async function ensureArticleAuthorsUpdated() {
  try {
    await db.update(articles).set({
      author_name: 'Staff Correspondent',
      author_role: 'Technical Writer',
    });
  } catch (err) {
    console.error('Failed to update article authors on startup:', err);
  }
}

app.listen(PORT, () => {
  console.log(`🚀 Express server running on http://localhost:${PORT}`);
  ensureArticleAuthorsUpdated().catch((err) =>
    console.error('Failed article authors update on startup:', err),
  );
  ensurePartnersClientsCountriesSeeded().catch((err) =>
    console.error('Failed auto-seed on startup:', err),
  );
  ensureServicesSeeded().catch((err) =>
    console.error('Failed services auto-seed on startup:', err),
  );
  ensureProductsSeeded().catch((err) =>
    console.error('Failed products auto-seed on startup:', err),
  );
  ensure301RedirectsSeeded().catch((err) =>
    console.error('Failed 301 redirects seed on startup:', err),
  );
});
