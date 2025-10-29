export interface CatalogProduct {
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
  category: 'smartphones' | 'airpods' | 'accessories';
  stock: number;
}

export const defaultProducts: CatalogProduct[] = [
  { id: 1, name: 'iPhone 15 Pro Max', brand: 'Apple', price: 159900, originalPrice: 179900, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop', rating: 4.8, reviews: 1250, features: ['256GB','Titanium','A17 Pro','5G'], discount: 11, category: 'smartphones', stock: 25 },
  { id: 2, name: 'Samsung Galaxy S24 Ultra', brand: 'Samsung', price: 129999, originalPrice: 149999, image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop', rating: 4.7, reviews: 980, features: ['512GB','S Pen','200MP Camera','5G'], discount: 13, category: 'smartphones', stock: 30 },
  { id: 3, name: 'OnePlus 12', brand: 'OnePlus', price: 64999, originalPrice: 74999, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop', rating: 4.6, reviews: 756, features: ['256GB','Snapdragon 8 Gen 3','100W Charging','5G'], discount: 13, category: 'smartphones', stock: 40 },
  { id: 4, name: 'Google Pixel 8 Pro', brand: 'Google', price: 106999, originalPrice: 119999, image: 'https://images.pexels.com/photos/9956763/pexels-photo-9956763.jpeg?w=400&h=400&fit=crop', rating: 4.5, reviews: 542, features: ['256GB','Tensor G3','AI Camera','5G'], discount: 11, category: 'smartphones', stock: 20 },
  { id: 5, name: 'Xiaomi 14 Pro', brand: 'Xiaomi', price: 79999, originalPrice: 89999, image: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop', rating: 4.4, reviews: 892, features: ['512GB','Snapdragon 8 Gen 3','120W Charging','5G'], discount: 11, category: 'smartphones', stock: 35 },
  { id: 6, name: 'Nothing Phone (2a)', brand: 'Nothing', price: 25999, originalPrice: 29999, image: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=400&fit=crop', rating: 4.3, reviews: 1124, features: ['256GB','Dimensity 7200 Pro','Glyph Interface','5G'], discount: 13, category: 'smartphones', stock: 50 },
  { id: 7, name: 'AirPods Pro (2nd Gen)', brand: 'Apple', price: 26900, originalPrice: 29900, image: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop', rating: 4.8, reviews: 2340, features: ['Active Noise Cancellation','Spatial Audio','MagSafe Case','6 Hours Battery'], discount: 10, category: 'airpods', stock: 60 },
  { id: 8, name: 'AirPods (3rd Gen)', brand: 'Apple', price: 19900, originalPrice: 22900, image: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop', rating: 4.6, reviews: 1890, features: ['Spatial Audio','MagSafe Case','6 Hours Battery','Sweat Resistant'], discount: 13, category: 'airpods', stock: 70 },
  { id: 9, name: 'AirPods Max', brand: 'Apple', price: 59900, originalPrice: 64900, image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400&h=400&fit=crop', rating: 4.7, reviews: 567, features: ['Premium Build','Active Noise Cancellation','Spatial Audio','20 Hours Battery'], discount: 8, category: 'airpods', stock: 15 },
  { id: 10, name: 'Sony WF-1000XM4', brand: 'Sony', price: 19990, originalPrice: 24990, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop', rating: 4.5, reviews: 1456, features: ['Industry Leading ANC','LDAC Support','8 Hours Battery','IPX4'], discount: 20, category: 'airpods', stock: 80 },
  { id: 11, name: '20W USB‑C Power Adapter', brand: 'Apple', price: 1599, originalPrice: 1990, image: 'https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2F109a1a511b214cbf8ad40afeefbf09d5?format=webp&width=800', rating: 4.6, reviews: 1542, features: ['20W Fast Charging','USB‑C','Overheat Protection'], discount: 20, category: 'accessories', stock: 200 },
  { id: 12, name: 'Adjustable Mobile Stand', brand: 'Universal', price: 799, originalPrice: 999, image: 'https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2Fd11f2037975d439d86b0fd6ffcb0f901?format=webp&width=800', rating: 4.4, reviews: 876, features: ['Aluminium','Foldable','Multi‑angle'], discount: 20, category: 'accessories', stock: 150 },
  { id: 13, name: 'Qi Wireless Charging Pad', brand: 'Universal', price: 1999, originalPrice: 2499, image: 'https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2F2fc0cf8c311241639f607cfcc95e58f1?format=webp&width=800', rating: 4.5, reviews: 645, features: ['10W/15W','Type‑C','LED Indicator'], discount: 20, category: 'accessories', stock: 120 },
];
