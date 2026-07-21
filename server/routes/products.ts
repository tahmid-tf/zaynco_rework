import { Router, Request, Response } from 'express';
import { db } from '../db';
import { products } from '../../src/db/schema';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { eq } from 'drizzle-orm';
import * as crypto from 'crypto';

const router = Router();

// GET /api/bossman/products
router.get('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const results = await db.select().from(products);

    // Format response to ensure is_active is 1/0 and features_json is formatted
    const formatted = results.map((p) => ({
      ...p,
      is_active: p.is_active ? 1 : 0,
      // Drizzle json column usually returns parsed object, but let's be safe
      features_json:
        typeof p.features_json === 'string' ? JSON.parse(p.features_json) : p.features_json,
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/bossman/products
router.post('/', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const { title, description, price, featuresJson, features_json, isActive, is_active } = req.body;
  const id = crypto.randomUUID();

  try {
    const finalFeatures = featuresJson || features_json || [];
    const finalActive = isActive !== undefined ? isActive : is_active !== undefined ? is_active : 1;

    await db.insert(products).values({
      id,
      title,
      description: description || '',
      price: price || 0,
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
  const { title, description, price, featuresJson, features_json, isActive, is_active } = req.body;

  try {
    const finalFeatures = featuresJson || features_json || [];
    const finalActive = isActive !== undefined ? isActive : is_active !== undefined ? is_active : 1;

    await db
      .update(products)
      .set({
        title,
        description: description || '',
        price: price || 0,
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
