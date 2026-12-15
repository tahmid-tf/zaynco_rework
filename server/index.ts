import express from 'express';
import compression from 'compression';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import * as dotenv from 'dotenv';
import { db } from './db';
import { articles, globalSettings, redirects, services, works } from '../src/db/schema';
import { eq, and } from 'drizzle-orm';
import { isHiddenServicePath } from '../src/app/lib/serviceVisibility';

// Import routes
import authRoutes from './routes/auth';
import settingsRoutes from './routes/settings';
import navigationRoutes from './routes/navigation';
import pagesRoutes from './routes/pages';
import productsRoutes, { ensureProductsSeeded } from './routes/products';
import inquiriesRoutes from './routes/inquiries';
import mediaRoutes from './routes/media';
import servicesRoutes, { ensureServicesSeeded, ensureOffshoreStaffAugmentationUpdated } from './routes/services';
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
import { uploadVariants } from './lib/uploadVariants';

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

// 301 Redirect www.zaynco.com to zaynco.com (non-www) for SEO canonical URL consistency
app.use((req, res, next) => {
  const host = req.headers.host || '';
  if (host.startsWith('www.')) {
    const nonWwwHost = host.slice(4);
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    return res.redirect(301, `${protocol}://${nonWwwHost}${req.originalUrl}`);
  }
  next();
});

// Prevent directory listing on uploads and asset folders
app.use((req, res, next) => {
  if (req.path.endsWith('/') && req.path.length > 1) {
    const staticDirs = ['/uploads/', '/assets/', '/public/'];
    if (staticDirs.some((dir) => req.path.startsWith(dir))) {
      return res.status(403).send('403 Forbidden: Directory listing is disabled.');
    }
  }
  next();
});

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
      res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
      res.setHeader('Link', '<https://zaynco.com/llms.txt>; rel="alternate"; type="text/markdown"');

      if (cfg.secHstsEnabled !== '0' && cfg.secHstsEnabled !== 'false') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
      }

      if (cfg.secCspEnabled !== '0' && cfg.secCspEnabled !== 'false') {
        // Broad CSP allowing Cloudflare Turnstile, Cloudflare Insights & GTM
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'self' http://localhost:3001 http://localhost:3000; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com https://static.cloudflareinsights.com https://www.googletagmanager.com https://*.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https: http:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https: http: ws: wss:; frame-src 'self' https://challenges.cloudflare.com https://id.demo.sagadpp.eu https://www.canva.com https://*.canva.com https://*.canva.cn;",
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

// Resized WebP variants of uploads (e.g. /uploads/team/photo.webp?w=640) for responsive images
app.use(
  '/uploads',
  uploadVariants(
    path.join(process.cwd(), 'uploads'),
    path.join(process.cwd(), '.cache', 'upload-variants'),
  ),
);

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

app.get(/.*/, (req, res, next) => {
  if (!isHiddenServicePath(req.path)) return next();

  const htmlPath = path.join(process.cwd(), 'dist/index.html');
  res.status(404).set('X-Robots-Tag', 'noindex');
  if (fs.existsSync(htmlPath)) return res.sendFile(htmlPath);
  return res.send('Page Not Found');
});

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

import * as crypto from 'crypto';

const DEFAULT_301_REDIRECTS = [
  { from_path: '/portfolio', to_path: '/works', status_code: 301 },
  { from_path: '/portfolio/', to_path: '/works', status_code: 301 },
  { from_path: '/services/bulk-sms-and-emails', to_path: '/services', status_code: 301 },
  { from_path: '/services/bulk-sms-and-emails/', to_path: '/services', status_code: 301 },
  { from_path: '/services/bulk-sms', to_path: '/services', status_code: 301 },
  { from_path: '/services/bulk-sms/', to_path: '/services', status_code: 301 },
  { from_path: '/sysops', to_path: '/services/web-development', status_code: 301 },
  { from_path: '/sysops/', to_path: '/services/web-development', status_code: 301 },
  { from_path: '/devops', to_path: '/services/web-development', status_code: 301 },
  { from_path: '/devops/', to_path: '/services/web-development', status_code: 301 },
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
  { from_path: '/blog', to_path: '/articles', status_code: 301 },
  { from_path: '/blog/', to_path: '/articles', status_code: 301 },
  { from_path: '/case-studies', to_path: '/works', status_code: 301 },
  { from_path: '/case-studies/', to_path: '/works', status_code: 301 },
  { from_path: '/services/staff-augmentation', to_path: '/services/offshore-staff-augmentation', status_code: 301 },
  { from_path: '/services/staff-augmentation/', to_path: '/services/offshore-staff-augmentation', status_code: 301 },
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
    const cleanPath = reqPath.split('?')[0].replace(/\/$/, '') || '/';

    // Articles detail
    if (cleanPath.startsWith('/articles/')) {
      const slugOrId = cleanPath.replace('/articles/', '').trim();
      if (slugOrId) {
        const rows = await db.select().from(articles).where(eq(articles.slug, slugOrId)).limit(1);
        const item = rows[0] || (await db.select().from(articles).where(eq(articles.id, slugOrId)).limit(1))[0];
        if (item) {
          const canonical = item.canonical_url || `https://zaynco.com/articles/${item.slug}`;
          const contentStr = typeof item.content_json === 'string' ? item.content_json : JSON.stringify(item.content_json || []);

          const schemas: any[] = [
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: item.title,
              description: item.seo_desc || item.excerpt,
              image: item.image || item.og_image || 'https://zaynco.com/assets/zaynco-llc-logo.png',
              author: {
                '@type': 'Organization',
                name: item.author_name || 'Staff Correspondent',
                jobTitle: item.author_role || 'Technical Writer',
              },
              publisher: {
                '@type': 'Organization',
                name: 'Zaynco Solution',
                url: 'https://zaynco.com',
                logo: { '@type': 'ImageObject', url: 'https://zaynco.com/assets/zaynco-llc-logo.png' },
              },
              datePublished: item.created_at ? new Date(item.created_at).toISOString() : new Date().toISOString(),
              mainEntityOfPage: canonical,
            },
          ];

          return {
            title: item.seo_title || `${item.title} | Zaynco Solution`,
            description: item.seo_desc || item.excerpt,
            ogTitle: item.og_title || item.seo_title || item.title,
            ogDescription: item.og_desc || item.seo_desc || item.excerpt,
            ogImage: item.og_image || item.image,
            canonicalUrl: canonical,
            schemaJson: schemas.length === 1 ? schemas[0] : schemas,
            bodyContent: `<h1>${item.title}</h1><p>${item.excerpt}</p><div>${contentStr}</div>`,
          };
        }
      }
    }

    // Works detail
    if (cleanPath.startsWith('/works/')) {
      const slugOrId = cleanPath.replace('/works/', '').trim();
      if (slugOrId) {
        const rows = await db.select().from(works).where(eq(works.slug, slugOrId)).limit(1);
        const item = rows[0] || (await db.select().from(works).where(eq(works.id, slugOrId)).limit(1))[0];
        if (item) {
          const canonical = item.canonical_url || `https://zaynco.com/works/${item.slug}`;
          return {
            title: item.seo_title || `${item.title} Case Study | Zaynco Solution`,
            description: item.seo_desc || item.tagline,
            ogTitle: item.og_title || item.seo_title || item.title,
            ogDescription: item.og_desc || item.seo_desc || item.tagline,
            ogImage: item.og_image || item.image,
            canonicalUrl: canonical,
            schemaJson: {
              '@context': 'https://schema.org',
              '@type': 'CreativeWork',
              name: item.title,
              description: item.tagline,
              image: item.image,
              creator: { '@type': 'Organization', name: 'Zaynco Solution', url: 'https://zaynco.com' },
              mainEntityOfPage: canonical,
            },
            bodyContent: `<h1>${item.title}</h1><p>${item.tagline}</p><div>${item.challenge || ''}${item.solution || ''}</div>`,
          };
        }
      }
    }

    // Services detail
    if (cleanPath.startsWith('/services/')) {
      const slug = cleanPath.replace('/services/', '').trim();
      if (slug) {
        const rows = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
        const item = rows[0];
        if (item) {
          const canonical = item.canonical_url || `https://zaynco.com/services/${item.slug}`;
          const faqs = Array.isArray(item.faqs_json) ? item.faqs_json : [];
          const schemas: any[] = [
            {
              '@context': 'https://schema.org',
              '@type': 'Service',
              name: item.title,
              description: item.tagline || item.short_desc,
              provider: { '@type': 'Organization', name: 'Zaynco Solution', url: 'https://zaynco.com' },
              mainEntityOfPage: canonical,
            },
          ];

          if (faqs.length > 0) {
            schemas.push({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faqs.map((f: any) => ({
                '@type': 'Question',
                name: f.q || f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.a || f.answer },
              })),
            });
          }

          return {
            title: item.seo_title || `${item.title} | Zaynco Solution`,
            description: item.seo_desc || item.short_desc,
            ogTitle: item.og_title || item.seo_title || item.title,
            ogDescription: item.og_desc || item.seo_desc || item.short_desc,
            ogImage: item.og_image || item.hero_img,
            canonicalUrl: canonical,
            schemaJson: schemas.length === 1 ? schemas[0] : schemas,
            bodyContent: `<h1>${item.title}</h1><p>${item.tagline}</p><p>${item.short_desc || ''}</p>`,
          };
        }
      }
    }

    // Static pages
    if (cleanPath === '/' || cleanPath === '') {
      return {
        title: 'Zaynco Solution — Full-Stack Digital Agency & Software Engineering',
        description: 'Zaynco Solution builds high-performance web applications, industrial IoT automation, custom software, and digital product passport solutions.',
        canonicalUrl: 'https://zaynco.com',
        schemaJson: {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'Zaynco Solution',
          url: 'https://zaynco.com',
          logo: 'https://zaynco.com/assets/zaynco-llc-logo.png',
          sameAs: ['https://www.facebook.com/zayncosolution', 'https://linkedin.com/company/zaynco'],
        },
        bodyContent: '<h1>Zaynco Solution</h1><p>Full-Stack Digital Agency & Software Engineering. Building web systems, IoT automation, and enterprise compliance.</p>',
      };
    }

    if (cleanPath === '/about') {
      return {
        title: 'About Us | Zaynco Solution',
        description: 'Learn about Zaynco Solution, our software engineering hubs in Dhaka and Vilnius, and our commitment to digital transformation.',
        canonicalUrl: 'https://zaynco.com/about',
        bodyContent: '<h1>About Zaynco Solution</h1><p>Software engineering hubs in Dhaka (BD) and Vilnius (LT). Enterprise web, IoT, and custom software development.</p>',
      };
    }

    if (cleanPath === '/contact') {
      return {
        title: 'Contact Us | Zaynco Solution',
        description: 'Get in touch with our product architects and engineering teams in Dhaka and Vilnius to discuss your project requirements.',
        canonicalUrl: 'https://zaynco.com/contact',
        bodyContent: '<h1>Contact Zaynco Solution</h1><p>Send an inquiry to our product architects and development teams.</p>',
      };
    }

    if (cleanPath === '/services') {
      return {
        title: 'Our Services | Zaynco Solution',
        description: 'Explore custom web development, mobile apps, IoT systems, AI automation, and digital product passport solutions.',
        canonicalUrl: 'https://zaynco.com/services',
        bodyContent: '<h1>Services</h1><p>Web Development, Mobile Apps, UX Design, IoT Systems, AI Automation, Digital Product Passport compliance.</p>',
      };
    }

    if (cleanPath === '/works') {
      return {
        title: 'Case Studies & Works | Zaynco Solution',
        description: 'Discover case studies and enterprise client projects delivered across web engineering, IoT systems, and cloud infrastructure.',
        canonicalUrl: 'https://zaynco.com/works',
        bodyContent: '<h1>Case Studies</h1><p>Real-world software engineering and IoT automation projects built for global clients.</p>',
      };
    }

    if (cleanPath === '/articles') {
      return {
        title: 'Insights & Technical Articles | Zaynco Solution',
        description: 'Technical articles, guides, and strategic insights on web engineering, aaPanel, Laravel, IoT, and Digital Product Passports.',
        canonicalUrl: 'https://zaynco.com/articles',
      };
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

async function ensureHighIntentArticlesSeeded() {
  try {
    const items = [
      {
        slug: 'aapanel-vs-cpanel-plesk-cyberpanel',
        title: 'aaPanel vs cPanel vs Plesk vs CyberPanel (2026 Enterprise VPS Guide)',
        category: 'Technology',
        excerpt:
          'Compare aaPanel, cPanel, Plesk, and CyberPanel for enterprise VPS hosting. Analysis of licensing costs, performance benchmarks, server hardening, and migration pathways.',
        content_json: [
          '# aaPanel vs cPanel vs Plesk vs CyberPanel (2026 Enterprise VPS Hosting Guide)',
          'Choosing the right server control panel is one of the most consequential infrastructure decisions for engineering teams managing Linux VPS deployments.',
          '## 1. Executive Summary & Cost Comparison',
          'While legacy commercial control panels like cPanel and Plesk charge steep per-account monthly licensing fees that compound at scale, modern open-source and modular panels like aaPanel and CyberPanel deliver superior Nginx/OpenLiteSpeed performance at zero licensing cost.',
          '### Licensing & Monthly Overhead Comparison',
          '- **cPanel / WHM**: Commercial per-account tier licensing ($17.49 - $59.99+/mo). High legacy overhead.',
          '- **Plesk Obsidian**: Commercial per-server licensing ($15.50 - $45/mo). Excellent multi-cloud integration.',
          '- **aaPanel**: Free & Open-Source modular LNMP/LAMP stack. Zero per-account fees. Built-in container & Nginx WAF tools.',
          '- **CyberPanel**: Free open-source edition built on OpenLiteSpeed engine. Ideal for LiteSpeed cache workloads.',
          '## 2. Resource Utilization & Nginx Performance',
          'aaPanel runs extremely lean, consuming under 120MB of RAM at idle on clean Ubuntu 24.04 LTS installations, compared to cPanel which requires 1GB+ base memory just for licensing and telemetry daemons.',
          '## 3. Security & Server Hardening Checklist',
          '1. **Web Application Firewall (WAF)**: Deploy Nginx WAF or ModSecurity rules.',
          '2. **Fail2ban Integration**: Auto-ban brute-force SSH and panel login attempts.',
          '3. **SSH Key Authentication Only**: Disable password-based root login.',
          '4. **Isolated PHP FPM Pools**: Ensure per-site user isolation to prevent cross-account directory traversal.',
          '## 4. Migration Strategy & Recommendation',
          'For fast-growing tech teams looking to reduce cloud infrastructure costs while maintaining enterprise Nginx performance, aaPanel is the premier choice for modern Linux VPS hosting.',
        ],
        date: 'July 31, 2026',
        read_time: '7 min read',
        author_name: 'Staff Correspondent',
        author_role: 'Technical Writer',
        author_img: '',
        image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
        accent: '#2776ea',
        seo_title: 'aaPanel vs cPanel vs Plesk vs CyberPanel (2026 VPS Guide)',
        seo_desc:
          'Compare aaPanel, cPanel, Plesk, and CyberPanel for enterprise VPS hosting. Features licensing costs, migration tools, server hardening, and performance benchmarks.',
        canonical_url: 'https://zaynco.com/articles/aapanel-vs-cpanel-plesk-cyberpanel',
        og_title: 'aaPanel vs cPanel vs Plesk vs CyberPanel (2026 VPS Guide)',
        og_desc:
          'Enterprise control panel benchmark: aaPanel vs cPanel vs Plesk vs CyberPanel.',
        og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
        focus_keyword: 'aaPanel vs cPanel enterprise cost alternatives',
      },
      {
        slug: 'laravel-vs-wordpress-enterprise',
        title: 'Laravel vs WordPress for Enterprise Applications: Architecture, Security & TCO',
        category: 'Strategy',
        excerpt:
          'In-depth architecture and security breakdown comparing Laravel custom web applications with enterprise WordPress. Total Cost of Ownership (TCO) evaluation and scalability metrics.',
        content_json: [
          '# Laravel vs WordPress for Enterprise Applications: Architecture, Security & TCO',
          'When building complex business applications or scaling customer portals, engineering leaders must decide between custom MVC frameworks like Laravel and CMS platforms like WordPress.',
          '## 1. Architectural Differences',
          'WordPress is built around a database-driven content query engine (`WP_Query`), making it fast for publishing blogs and simple corporate websites. However, when handling custom business logic, multi-role RBAC, and heavy API integrations, WordPress plugins create technical debt.',
          'Laravel is a full-featured MVC framework with Eloquent ORM, built-in queue workers, database migrations, and native API routing.',
          '## 2. Security Benchmark',
          'Over 90% of web vulnerabilities in CMS platforms originate from third-party plugins. Laravel eliminates plugin bloat by implementing custom, audited code routines.',
          '## 3. Total Cost of Ownership (TCO) & Scalability',
          '- **Initial MVP Cost**: WordPress ($500 - $2,500) vs Laravel ($2,500 - $10,000+)',
          '- **5-Year Maintenance Cost**: WordPress requires constant plugin/core security updates and database vacuuming. Laravel apps scale cleanly with zero plugin conflicts.',
          '## 4. Final Verdict',
          'Choose WordPress for content-first blogs or simple brochure websites. Choose Laravel for custom SaaS platforms, complex customer portals, e-commerce applications, and secure enterprise tools.',
        ],
        date: 'July 31, 2026',
        read_time: '8 min read',
        author_name: 'Staff Correspondent',
        author_role: 'Technical Writer',
        author_img: '',
        image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
        accent: '#00E8FF',
        seo_title: 'Laravel vs WordPress for Enterprise Applications | Zaynco Solution',
        seo_desc:
          'Compare Laravel vs WordPress for enterprise web applications. Architecture, security vulnerability analysis, and Total Cost of Ownership (TCO).',
        canonical_url: 'https://zaynco.com/articles/laravel-vs-wordpress-enterprise',
        og_title: 'Laravel vs WordPress for Enterprise Applications | Zaynco Solution',
        og_desc:
          'Architecture, security, and TCO breakdown: Laravel vs WordPress for enterprise applications.',
        og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
        focus_keyword: 'Laravel vs WordPress enterprise software application',
      },
      {
        slug: 'ai-integration-readiness-checklist-b2b',
        title: 'AI Integration Readiness Checklist for B2B & Legacy Systems',
        category: 'AI & Automation',
        excerpt:
          'A 7-step evaluation framework for integrating LLM, RAG, and automation pipelines into legacy databases, ERPs, and B2B software architectures.',
        content_json: [
          '# AI Integration Readiness Checklist for B2B & Legacy Systems',
          'Integrating Artificial Intelligence and Large Language Model (LLM) agents into legacy business software requires careful technical planning around data privacy, vector indexing, and API security.',
          '## The 7-Step AI Readiness Checklist',
          '### 1. Data Structuring & Sanitization',
          'Ensure legacy database schemas (MySQL, PostgreSQL, Oracle) are clean, indexed, and sanitized of PII before feeding RAG pipelines.',
          '### 2. API & Middleware Gateway',
          'Build secure REST or GraphQL middleware to connect legacy backend systems with AI orchestration frameworks.',
          '### 3. Vector Database Indexing',
          'Set up high-performance vector search databases (Pinecone, Qdrant, or PGVector) for semantic document retrieval.',
          '### 4. Privacy & SOC2 Compliance',
          'Enforce strict data boundary controls ensuring enterprise data is never used to train public foundation models.',
          '### 5. Fallback & Human-in-the-Loop Safeguards',
          'Design deterministic fallback paths so AI agents gracefully hand off complex customer edge cases to human specialists.',
          '### 6. Rate Limiting & Token Cost Management',
          'Implement API token budget caps and caching layers to optimize LLM API cost efficiency.',
          '### 7. Continuous Evaluation Metrics',
          'Track model response accuracy, latency, and hallucination rates in real-time staging environments.',
        ],
        date: 'July 31, 2026',
        read_time: '6 min read',
        author_name: 'Staff Correspondent',
        author_role: 'Technical Writer',
        author_img: '',
        image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
        accent: '#10B981',
        seo_title: 'AI Integration Readiness Checklist for B2B Systems | Zaynco Solution',
        seo_desc:
          'A 7-step readiness checklist for integrating AI agents and RAG pipelines into legacy B2B databases and enterprise systems.',
        canonical_url: 'https://zaynco.com/articles/ai-integration-readiness-checklist-b2b',
        og_title: 'AI Integration Readiness Checklist for B2B Systems | Zaynco Solution',
        og_desc:
          '7-step readiness checklist for integrating AI agents into legacy B2B systems.',
        og_image: '/uploads/zaynco-llc-social-share-image-ab4b7a.webp',
        focus_keyword: 'AI integration readiness checklist legacy systems B2B',
      },
    ];

    for (const art of items) {
      const existing = await db
        .select()
        .from(articles)
        .where(eq(articles.slug, art.slug))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(articles).values({
          id: crypto.randomUUID(),
          slug: art.slug,
          title: art.title,
          category: art.category,
          excerpt: art.excerpt,
          content_json: art.content_json,
          date: art.date,
          read_time: art.read_time,
          author_name: art.author_name,
          author_role: art.author_role,
          author_img: art.author_img,
          image: art.image,
          accent: art.accent,
          seo_title: art.seo_title,
          seo_desc: art.seo_desc,
          canonical_url: art.canonical_url,
          og_title: art.og_title,
          og_desc: art.og_desc,
          og_image: art.og_image,
          focus_keyword: art.focus_keyword,
          is_active: true,
          show_toc: true,
          order_index: 0,
        });
      }
    }

    // Update website cost article
    const costArticles = await db
      .select()
      .from(articles)
      .where(eq(articles.slug, 'how-much-does-a-website-cost-in-bangladesh'))
      .limit(1);

    if (costArticles[0]) {
      await db
        .update(articles)
        .set({
          excerpt:
            'Comprehensive 2026 pricing guide for website development in Bangladesh: Standard Corporate Sites ($500–$1,500), Custom Web Applications ($2,000–$5,000), and Enterprise Platforms ($5,000–$12,000+).',
          content_json: [
            '# How Much Does a Website Cost in Bangladesh? (2026 Complete Pricing Guide)',
            'Understanding website design and web application development costs in Bangladesh requires looking beyond simple upfront quotes to evaluate features, performance, security, and long-term hosting overhead.',
            '## Real Website Cost Breakdown Tiers (2026)',
            '### Tier 1: Standard Corporate Business Website ($500 – $1,500)',
            '- **Best for**: Small businesses, professional service providers, local companies.',
            '- **Includes**: Up to 10 custom designed pages, mobile responsive layout, SEO meta tags, contact form with email notifications, and Google Maps integration.',
            '### Tier 2: Custom E-Commerce & Web Applications ($2,000 – $5,000)',
            '- **Best for**: Growing online brands, SaaS products, custom customer portals.',
            '- **Includes**: Custom React / Next.js or Laravel architecture, payment gateway integration (bKash, SSLCommerz, Stripe), admin dashboard, user authentication, and high-performance database schema.',
            '### Tier 3: Enterprise Software & Industrial IoT Portals ($5,000 – $12,000+)',
            '- **Best for**: Manufacturers, logistics firms, enterprise software systems.',
            '- **Includes**: Multi-tenant database architecture, real-time IoT sensor telemetry, custom API integrations, 2FA security, and dedicated cloud VPS deployment (aaPanel / Docker).',
          ],
        })
        .where(eq(articles.id, costArticles[0].id));
    }
  } catch (err) {
    console.error('Failed high intent articles seed on startup:', err);
  }
}

app.listen(PORT, () => {
  console.log(`🚀 Express server running on http://localhost:${PORT}`);
  ensureArticleAuthorsUpdated().catch((err) =>
    console.error('Failed article authors update on startup:', err),
  );
  ensureHighIntentArticlesSeeded().catch((err) =>
    console.error('Failed high intent articles seed on startup:', err),
  );
  ensurePartnersClientsCountriesSeeded().catch((err) =>
    console.error('Failed auto-seed on startup:', err),
  );
  ensureServicesSeeded().catch((err) =>
    console.error('Failed services auto-seed on startup:', err),
  );
  ensureOffshoreStaffAugmentationUpdated().catch((err) =>
    console.error('Failed Offshore Staff Augmentation update on startup:', err),
  );
  ensureProductsSeeded().catch((err) =>
    console.error('Failed products auto-seed on startup:', err),
  );
  ensure301RedirectsSeeded().catch((err) =>
    console.error('Failed 301 redirects seed on startup:', err),
  );
});
