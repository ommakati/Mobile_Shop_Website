import type { RequestHandler } from 'express';
import { getStore } from '../store/products';

const parseFeatures = (features?: unknown): string => {
  if (!features) return '[]';
  if (Array.isArray(features)) return JSON.stringify(features);
  if (typeof features === 'string') {
    try { JSON.parse(features); return features; } catch { return JSON.stringify(features.split(',').map(s=>s.trim()).filter(Boolean)); }
  }
  return '[]';
};

export const getProducts: RequestHandler = async (_req, res) => {
  try {
    const store = await getStore();
    const products = await store.list();
    res.json({ products });
  } catch (e: any) {
    res.status(500).json({ error: 'STORE_ERROR', message: e?.message || 'Failed to fetch products' });
  }
};

export const createProduct: RequestHandler = async (req, res) => {
  try {
    const { id, name, brand, price, originalPrice, image, rating = 0, reviews = 0, features = [], discount = 0, category, stock = 0, isCustom = 1 } = req.body || {};
    if (!name || !brand || !price || !originalPrice || !image || !category) return res.status(400).json({ error: 'BAD_REQUEST' });
    const feat = parseFeatures(features);
    const store = await getStore();
    const newId = await store.create({ id, name, brand, price, originalPrice, image, rating, reviews, features: JSON.parse(feat), discount, category, stock, isCustom: !!isCustom });
    res.status(201).json({ id: newId });
  } catch (e: any) {
    res.status(500).json({ error: 'DB_ERROR', message: e?.message || 'Failed to create product' });
  }
};

export const updateProduct: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, brand, price, originalPrice, image, rating, reviews, features, discount, category, stock, isCustom } = req.body || {};
    const feat = parseFeatures(features);
    const store = await getStore();
    await store.update(id, { name, brand, price, originalPrice, image, rating, reviews, features: JSON.parse(feat), discount, category, stock, isCustom });
    res.json({ ok: true });
  } catch (e: any) {
    res.status(500).json({ error: 'DB_ERROR', message: e?.message || 'Failed to update product' });
  }
};

export const deleteProduct: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const store = await getStore();
    await store.remove(id);
    res.json({ ok: true });
  } catch (e: any) {
    res.status(500).json({ error: 'DB_ERROR', message: e?.message || 'Failed to delete product' });
  }
};

export const dbHealth: RequestHandler = async (_req, res) => {
  try { const store = await getStore(); const ok = await store.health(); res.json({ ok, backend: store.backend() }); }
  catch (e: any) { res.status(500).json({ ok: false, error: e?.message || 'Store failed' }); }
};
