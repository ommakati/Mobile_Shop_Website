import type { RequestHandler } from 'express';
import { ensureSchema, initPool } from '../db/mysql';
import { defaultProducts } from '../../shared/catalog';

export const seedDefaults: RequestHandler = async (_req, res) => {
  try {
    await ensureSchema();
    const db = await initPool();

    let inserted = 0;
    for (const p of defaultProducts) {
      const features = JSON.stringify(Array.isArray(p.features) ? p.features : []);
      const discount = typeof p.discount === 'number' ? p.discount : Math.max(0, Math.round((1 - (p.price / p.originalPrice)) * 100));
      await db.query(
        `INSERT INTO products (id, name, brand, price, original_price, image, rating, reviews, features, discount, category, stock, is_custom)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), brand=VALUES(brand), price=VALUES(price), original_price=VALUES(original_price), image=VALUES(image), rating=VALUES(rating), reviews=VALUES(reviews), features=VALUES(features), discount=VALUES(discount), category=VALUES(category), stock=VALUES(stock), is_custom=VALUES(is_custom)`,
        [p.id, p.name, p.brand, p.price, p.originalPrice, p.image, p.rating, p.reviews, features, discount, p.category, p.stock, 0]
      );
      inserted += 1;
    }

    res.json({ ok: true, inserted });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e?.message || 'Failed to seed DB' });
  }
};
