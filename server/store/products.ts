import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { initPool } from '../db/mysql';

export interface Product {
  id: number;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  image: string;
  rating: number;
  reviews: number;
  features: string[];
  discount: number;
  category: string;
  stock: number;
  isCustom: boolean;
}

export interface ProductInput extends Omit<Product, 'id' | 'isCustom' | 'rating' | 'reviews' | 'discount' | 'stock'> {
  id?: number;
  rating?: number;
  reviews?: number;
  discount?: number;
  stock?: number;
  isCustom?: boolean;
}

export interface ProductStore {
  list(): Promise<Product[]>;
  create(p: ProductInput): Promise<number>;
  update(id: number, p: Partial<ProductInput>): Promise<void>;
  remove(id: number): Promise<void>;
  health(): Promise<boolean>;
  backend(): 'mysql' | 'file';
}

// Seed catalog used by file store
const seed: Product[] = [
  { id: 1, name: 'iPhone 15 Pro Max', brand: 'Apple', price: 159900, originalPrice: 179900, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop', rating: 4.8, reviews: 1250, features: ['256GB','Titanium','A17 Pro','5G'], discount: 11, category: 'smartphones', stock: 25, isCustom: false },
  { id: 2, name: 'Samsung Galaxy S24 Ultra', brand: 'Samsung', price: 129999, originalPrice: 149999, image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop', rating: 4.7, reviews: 980, features: ['512GB','S Pen','200MP Camera','5G'], discount: 13, category: 'smartphones', stock: 30, isCustom: false },
  { id: 3, name: 'OnePlus 12', brand: 'OnePlus', price: 64999, originalPrice: 74999, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop', rating: 4.6, reviews: 756, features: ['256GB','Snapdragon 8 Gen 3','100W Charging','5G'], discount: 13, category: 'smartphones', stock: 40, isCustom: false },
  { id: 4, name: 'Google Pixel 8 Pro', brand: 'Google', price: 106999, originalPrice: 119999, image: 'https://images.pexels.com/photos/9956763/pexels-photo-9956763.jpeg?w=400&h=400&fit=crop', rating: 4.5, reviews: 542, features: ['256GB','Tensor G3','AI Camera','5G'], discount: 11, category: 'smartphones', stock: 20, isCustom: false },
  { id: 5, name: 'Xiaomi 14 Pro', brand: 'Xiaomi', price: 79999, originalPrice: 89999, image: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop', rating: 4.4, reviews: 892, features: ['512GB','Snapdragon 8 Gen 3','120W Charging','5G'], discount: 11, category: 'smartphones', stock: 35, isCustom: false },
  { id: 6, name: 'Nothing Phone (2a)', brand: 'Nothing', price: 25999, originalPrice: 29999, image: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=400&fit=crop', rating: 4.3, reviews: 1124, features: ['256GB','Dimensity 7200 Pro','Glyph Interface','5G'], discount: 13, category: 'smartphones', stock: 50, isCustom: false },
  { id: 7, name: 'AirPods Pro (2nd Gen)', brand: 'Apple', price: 26900, originalPrice: 29900, image: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop', rating: 4.8, reviews: 2340, features: ['Active Noise Cancellation','Spatial Audio','MagSafe Case','6 Hours Battery'], discount: 10, category: 'airpods', stock: 60, isCustom: false },
  { id: 8, name: 'AirPods (3rd Gen)', brand: 'Apple', price: 19900, originalPrice: 22900, image: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop', rating: 4.6, reviews: 1890, features: ['Spatial Audio','MagSafe Case','6 Hours Battery','Sweat Resistant'], discount: 13, category: 'airpods', stock: 70, isCustom: false },
  { id: 9, name: 'AirPods Max', brand: 'Apple', price: 59900, originalPrice: 64900, image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400&h=400&fit=crop', rating: 4.7, reviews: 567, features: ['Premium Build','Active Noise Cancellation','Spatial Audio','20 Hours Battery'], discount: 8, category: 'airpods', stock: 15, isCustom: false },
  { id: 10, name: 'Sony WF-1000XM4', brand: 'Sony', price: 19990, originalPrice: 24990, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop', rating: 4.5, reviews: 1456, features: ['Industry Leading ANC','LDAC Support','8 Hours Battery','IPX4'], discount: 20, category: 'airpods', stock: 80, isCustom: false },
  { id: 11, name: '20W USB‑C Power Adapter', brand: 'Apple', price: 1599, originalPrice: 1990, image: 'https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2F109a1a511b214cbf8ad40afeefbf09d5?format=webp&width=800', rating: 4.6, reviews: 1542, features: ['20W Fast Charging','USB‑C','Overheat Protection'], discount: 20, category: 'accessories', stock: 200, isCustom: false },
  { id: 12, name: 'Adjustable Mobile Stand', brand: 'Universal', price: 799, originalPrice: 999, image: 'https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2Fd11f2037975d439d86b0fd6ffcb0f901?format=webp&width=800', rating: 4.4, reviews: 876, features: ['Aluminium','Foldable','Multi‑angle'], discount: 20, category: 'accessories', stock: 150, isCustom: false },
  { id: 13, name: 'Qi Wireless Charging Pad', brand: 'Universal', price: 1999, originalPrice: 2499, image: 'https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2F2fc0cf8c311241639f607cfcc95e58f1?format=webp&width=800', rating: 4.5, reviews: 645, features: ['10W/15W','Type‑C','LED Indicator'], discount: 20, category: 'accessories', stock: 120, isCustom: false },
];

class FileStore implements ProductStore {
  private filePath: string;
  constructor() {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    this.filePath = path.resolve(__dirname, '../db/local-products.json');
  }
  backend(): 'file' { return 'file'; }
  async ensure(): Promise<void> {
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await fs.writeFile(this.filePath, JSON.stringify(seed, null, 2), 'utf-8');
    }
  }
  async read(): Promise<Product[]> {
    await this.ensure();
    const buf = await fs.readFile(this.filePath, 'utf-8');
    const data = JSON.parse(buf);
    return Array.isArray(data) ? data : seed;
  }
  async write(list: Product[]): Promise<void> {
    await fs.writeFile(this.filePath, JSON.stringify(list, null, 2), 'utf-8');
  }
  async list(): Promise<Product[]> { return this.read(); }
  async create(p: ProductInput): Promise<number> {
    const list = await this.read();
    const id = p.id ?? Date.now();
    const discount = p.discount ?? Math.max(0, Math.round((1 - (p.price / p.originalPrice)) * 100));
    const rec: Product = {
      id,
      name: p.name,
      brand: p.brand,
      price: p.price,
      originalPrice: p.originalPrice,
      image: p.image,
      rating: p.rating ?? 0,
      reviews: p.reviews ?? 0,
      features: Array.isArray(p.features) ? p.features : [],
      discount,
      category: p.category,
      stock: p.stock ?? 0,
      isCustom: p.isCustom ?? true,
    };
    const next = [rec, ...list.filter(x => x.id !== id)];
    await this.write(next);
    return id;
  }
  async update(id: number, p: Partial<ProductInput>): Promise<void> {
    const list = await this.read();
    const idx = list.findIndex(x => x.id === id);
    if (idx === -1) return;
    const cur = list[idx];
    const merged: Product = {
      ...cur,
      ...p,
      originalPrice: p.originalPrice ?? cur.originalPrice,
      features: Array.isArray(p.features) ? p.features : cur.features,
      isCustom: p.isCustom ?? cur.isCustom,
      discount: p.discount ?? cur.discount,
      stock: p.stock ?? cur.stock,
      price: p.price ?? cur.price,
      name: p.name ?? cur.name,
      brand: p.brand ?? cur.brand,
      image: p.image ?? cur.image,
      category: p.category ?? cur.category,
      rating: p.rating ?? cur.rating,
      reviews: p.reviews ?? cur.reviews,
    } as Product;
    list[idx] = merged;
    await this.write(list);
  }
  async remove(id: number): Promise<void> {
    const list = await this.read();
    const next = list.filter(x => x.id !== id);
    await this.write(next);
  }
  async health(): Promise<boolean> { return true; }
}

class MySQLStore implements ProductStore {
  backend(): 'mysql' { return 'mysql'; }
  async list(): Promise<Product[]> {
    const db = await initPool();
    const [rows] = await db.query('SELECT * FROM products ORDER BY created_at DESC');
    const products = (rows as any[]).map(r => ({
      id: Number(r.id),
      name: r.name,
      brand: r.brand,
      price: Number(r.price),
      originalPrice: Number(r.original_price),
      image: r.image,
      rating: Number(r.rating ?? 0),
      reviews: Number(r.reviews ?? 0),
      features: (() => { try { return JSON.parse(r.features || '[]'); } catch { return []; } })(),
      discount: Number(r.discount ?? 0),
      category: r.category,
      stock: Number(r.stock ?? 0),
      isCustom: Boolean(r.is_custom),
    })) as Product[];
    return products;
  }
  async create(p: ProductInput): Promise<number> {
    const db = await initPool();
    const rowId = p.id ?? Date.now();
    const features = Array.isArray(p.features) ? JSON.stringify(p.features) : '[]';
    const rating = p.rating ?? 0;
    const reviews = p.reviews ?? 0;
    const discount = p.discount ?? Math.max(0, Math.round((1 - (p.price / p.originalPrice)) * 100));
    const isCustom = p.isCustom ? 1 : 0;
    await db.query(
      `INSERT INTO products (id, name, brand, price, original_price, image, rating, reviews, features, discount, category, stock, is_custom)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name=VALUES(name), brand=VALUES(brand), price=VALUES(price), original_price=VALUES(original_price), image=VALUES(image), rating=VALUES(rating), reviews=VALUES(reviews), features=VALUES(features), discount=VALUES(discount), category=VALUES(category), stock=VALUES(stock), is_custom=VALUES(is_custom)`,
      [rowId, p.name, p.brand, p.price, p.originalPrice, p.image, rating, reviews, features, discount, p.category, p.stock ?? 0, isCustom]
    );
    return rowId;
  }
  async update(id: number, p: Partial<ProductInput>): Promise<void> {
    const db = await initPool();
    const features = Array.isArray(p.features) ? JSON.stringify(p.features) : undefined;
    await db.query(
      `UPDATE products SET name=?, brand=?, price=?, original_price=?, image=?, rating=?, reviews=?, features=?, discount=?, category=?, stock=?, is_custom=? WHERE id=?`,
      [p.name, p.brand, p.price, p.originalPrice, p.image, p.rating, p.reviews, features ?? JSON.stringify([]), p.discount, p.category, p.stock, p.isCustom ? 1 : 0, id]
    );
  }
  async remove(id: number): Promise<void> {
    const db = await initPool();
    await db.query('DELETE FROM products WHERE id=?', [id]);
  }
  async health(): Promise<boolean> {
    try { const db = await initPool(); await db.query('SELECT 1'); return true; } catch { return false; }
  }
}

export async function getStore(): Promise<ProductStore> {
  try {
    const mysqlStore = new MySQLStore();
    if (await mysqlStore.health()) return mysqlStore;
  } catch {}
  return new FileStore();
}
