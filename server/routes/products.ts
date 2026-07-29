import { Router, Request, Response } from 'express';
import { db } from '../db';
import { products } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq, sql } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

export const DEFAULT_PRODUCTS = [
  {
    id: 'aiworkflow',
    title: 'AI Workflow Automation',
    description:
      'Tell us your repetitive tasks and business workflows, and we will automate them end-to-end with custom AI agents and integrations to make your operations hassle-free.',
    price: 999,
    accent: '#00E8FF',
    features_json: [
      'Repetitive task & process automation',
      'Custom AI agent & LLM workflow integration',
      'Multi-app webhooks (Zapier, Make, custom APIs)',
      'Automated document, lead & email processing',
      'Smart error handling & alert notifications',
      '30-day managed optimization & support',
    ],
    is_active: true,
  },
  {
    id: 'launchkit',
    title: 'LaunchKit',
    description:
      'Everything a new business needs to establish a compelling online presence — delivered fast, built to last.',
    price: 999,
    accent: '#6B35FF',
    features_json: [
      '5-page responsive website',
      'Custom logo & brand kit',
      '1 year managed hosting',
      '3-month SEO foundation',
      'Google Analytics & Search Console setup',
      '60-day post-launch support',
    ],
    is_active: true,
  },
  {
    id: 'growthsuite',
    title: 'GrowthSuite',
    description:
      'A complete monthly digital marketing retainer — SEO, ads, social, and transparent reporting handled end-to-end.',
    price: 499,
    accent: '#10B981',
    features_json: [
      'SEO content strategy & execution',
      'Google Ads campaign management',
      'Social media management (3 platforms)',
      '4 email campaigns per month',
      'Monthly analytics & ROI report',
      'Dedicated account manager',
    ],
    is_active: true,
  },
  {
    id: 'appfirst',
    title: 'AppFirst',
    description:
      'A production-ready cross-platform mobile app on iOS and Android, from concept to App Store submission.',
    price: 3999,
    accent: '#00E8FF',
    features_json: [
      'iOS & Android apps (React Native / Flutter)',
      'UX research & high-fidelity UI design',
      'Backend API & database development',
      'Push notification system',
      'App Store & Play Store launch',
      '3-month post-launch warranty',
    ],
    is_active: true,
  },
  {
    id: 'brandforge',
    title: 'BrandForge',
    description:
      'Strategic brand identity that positions your business with authority and visual clarity across every touchpoint.',
    price: 599,
    accent: '#A855F7',
    features_json: [
      'Brand strategy & positioning workshop',
      'Primary + secondary logo suite',
      'Full color & typography system',
      'Brand style guide (50+ pages)',
      'Business card & letterhead templates',
      'Social media profile & cover templates',
    ],
    is_active: true,
  },
  {
    id: 'smartconnect',
    title: 'SmartConnect',
    description:
      'A turnkey IoT deployment for agricultural, industrial, or commercial environments — hardware to live dashboard.',
    price: 2499,
    accent: '#F97316',
    features_json: [
      'Site survey & sensor placement mapping',
      'Hardware procurement & installation',
      'Real-time monitoring web dashboard',
      'Alert & notification system',
      '12-month hardware warranty',
      'Cloud data storage (1 year included)',
    ],
    is_active: true,
  },
  {
    id: 'storeengine',
    title: 'StoreEngine',
    description:
      'A fully built eCommerce platform — product catalog, payment gateway, logistics integration, and conversion-optimized from day one.',
    price: 1999,
    accent: '#F43F5E',
    features_json: [
      'Custom WooCommerce or Shopify store',
      'Up to 200 product listings setup',
      'Payment gateway integration (Stripe, SSLCommerz)',
      'Inventory & order management system',
      'Shipping & logistics integration',
      '3-month SEO + CRO foundation',
    ],
    is_active: true,
  },
];

export async function ensureProductsSeeded() {
  try {
    // Auto-migrate: ensure accent column exists in live MySQL products table
    try {
      await db.execute(
        sql`ALTER TABLE products ADD COLUMN accent VARCHAR(20) NOT NULL DEFAULT '#00E8FF'`,
      );
    } catch {
      // Column already exists or error ignored
    }

    const existing = await db.select().from(products);
    const existingIds = new Set(existing.map((p) => p.id));
    for (const p of DEFAULT_PRODUCTS) {
      if (!existingIds.has(p.id)) {
        await db.insert(products).values({
          id: p.id,
          title: p.title,
          description: p.description,
          price: p.price,
          accent: p.accent,
          features_json: p.features_json,
          is_active: p.is_active,
        });
      }
    }
  } catch (err) {
    console.error('Failed to seed products:', err);
  }
}

// GET /api/bossman/products
router.get('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await ensureProductsSeeded();
    const results = await db.select().from(products);

    const formatted = results.map((p) => ({
      ...p,
      accent: p.accent || '#00E8FF',
      is_active: p.is_active ? 1 : 0,
      features_json:
        typeof p.features_json === 'string' ? JSON.parse(p.features_json) : p.features_json,
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Error fetching products:', error);
    // Fallback gracefully to default items formatted so admin UI never breaks
    const fallback = DEFAULT_PRODUCTS.map((p) => ({
      ...p,
      is_active: p.is_active ? 1 : 0,
    }));
    res.json(fallback);
  }
});

// POST /api/bossman/products
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { title, description, price, accent, featuresJson, features_json, isActive, is_active } = req.body;
  const id = crypto.randomUUID();

  try {
    const finalFeatures = featuresJson || features_json || [];
    const finalActive = isActive !== undefined ? isActive : is_active !== undefined ? is_active : 1;

    await db.insert(products).values({
      id,
      title,
      description: description || '',
      price: price || 0,
      accent: accent || '#00E8FF',
      features_json: finalFeatures,
      is_active: finalActive === 1 || finalActive === true,
    });

    res.json({ id, success: true });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/bossman/products/:id
router.put('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { title, description, price, accent, featuresJson, features_json, isActive, is_active } = req.body;

  try {
    const finalFeatures = featuresJson || features_json || [];
    const finalActive = isActive !== undefined ? isActive : is_active !== undefined ? is_active : 1;

    await db
      .update(products)
      .set({
        title,
        description: description || '',
        price: price || 0,
        accent: accent || '#00E8FF',
        features_json: finalFeatures,
        is_active: finalActive === 1 || finalActive === true,
      })
      .where(eq(products.id, id));

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/bossman/products/:id
router.delete('/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await db.delete(products).where(eq(products.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
