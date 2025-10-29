export interface ProductDTO {
  id?: number;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  image: string;
  rating?: number;
  reviews?: number;
  features?: string[] | string;
  discount?: number;
  category: 'smartphones' | 'airpods' | 'accessories';
  stock?: number;
  isCustom?: boolean;
}

export interface Product extends Omit<ProductDTO, 'originalPrice' | 'features'> {
  id: number;
  originalPrice: number;
  features: string[];
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!res.ok) {
    const txt = await res.text().catch(()=>'');
    throw new Error(txt || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchProducts(): Promise<Product[]> {
  const data = await api<{ products: any[] }>('/api/products');
  return (data.products || []).map((r) => ({
    id: Number(r.id),
    name: r.name,
    brand: r.brand,
    price: Number(r.price),
    originalPrice: Number(r.originalPrice ?? r.original_price ?? 0),
    image: r.image,
    rating: Number(r.rating ?? 0),
    reviews: Number(r.reviews ?? 0),
    features: Array.isArray(r.features) ? r.features : (()=>{ try { return JSON.parse(r.features || '[]'); } catch { return []; } })(),
    discount: Number(r.discount ?? 0),
    category: (r.category as any) ?? 'smartphones',
    stock: Number(r.stock ?? 0),
    isCustom: Boolean(r.isCustom ?? r.is_custom),
  }));
}

export async function createProductApi(p: ProductDTO): Promise<{ id: number }> {
  const payload = {
    ...p,
    rating: p.rating ?? 0,
    reviews: p.reviews ?? 0,
    discount: p.discount ?? Math.max(0, Math.round((1 - (p.price / p.originalPrice)) * 100)),
  };
  return api<{ id: number }>('/api/products', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateProductApi(id: number, p: Partial<ProductDTO>): Promise<{ ok: true }> {
  return api<{ ok: true }>(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(p) });
}

export async function deleteProductApi(id: number): Promise<{ ok: true }> {
  return api<{ ok: true }>(`/api/products/${id}`, { method: 'DELETE' });
}

export async function seedDefaultsApi(): Promise<{ ok: boolean; inserted: number }> {
  return api<{ ok: boolean; inserted: number }>(`/api/db/seed`, { method: 'POST' });
}
