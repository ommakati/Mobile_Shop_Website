import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Search, Menu, Star, Heart, Plus, Minus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { fetchProducts } from "@/lib/api";
import Chatbot from "@/components/Chatbot";

// Product data
const smartphones = [
  {
    id: 1,
    name: "iPhone 15 Pro Max",
    brand: "Apple",
    price: 159900,
    originalPrice: 179900,
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop",
    rating: 4.8,
    reviews: 1250,
    features: ["256GB", "Titanium", "A17 Pro", "5G"],
    discount: 11
  },
  {
    id: 2,
    name: "Samsung Galaxy S24 Ultra",
    brand: "Samsung",
    price: 129999,
    originalPrice: 149999,
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop",
    rating: 4.7,
    reviews: 980,
    features: ["512GB", "S Pen", "200MP Camera", "5G"],
    discount: 13
  },
  {
    id: 3,
    name: "OnePlus 12",
    brand: "OnePlus",
    price: 64999,
    originalPrice: 74999,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop",
    rating: 4.6,
    reviews: 756,
    features: ["256GB", "Snapdragon 8 Gen 3", "100W Charging", "5G"],
    discount: 13
  },
  {
    id: 4,
    name: "Google Pixel 8 Pro",
    brand: "Google",
    price: 106999,
    originalPrice: 119999,
    image: "https://images.pexels.com/photos/9956763/pexels-photo-9956763.jpeg?w=400&h=400&fit=crop",
    rating: 4.5,
    reviews: 542,
    features: ["256GB", "Tensor G3", "AI Camera", "5G"],
    discount: 11
  },
  {
    id: 5,
    name: "Xiaomi 14 Pro",
    brand: "Xiaomi",
    price: 79999,
    originalPrice: 89999,
    image: "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop",
    rating: 4.4,
    reviews: 892,
    features: ["512GB", "Snapdragon 8 Gen 3", "120W Charging", "5G"],
    discount: 11
  },
  {
    id: 6,
    name: "Nothing Phone (2a)",
    brand: "Nothing",
    price: 25999,
    originalPrice: 29999,
    image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=400&fit=crop",
    rating: 4.3,
    reviews: 1124,
    features: ["256GB", "Dimensity 7200 Pro", "Glyph Interface", "5G"],
    discount: 13
  }
];

const airpods = [
  {
    id: 7,
    name: "AirPods Pro (2nd Gen)",
    brand: "Apple",
    price: 26900,
    originalPrice: 29900,
    image: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop",
    rating: 4.8,
    reviews: 2340,
    features: ["Active Noise Cancellation", "Spatial Audio", "MagSafe Case", "6 Hours Battery"],
    discount: 10
  },
  {
    id: 8,
    name: "AirPods (3rd Gen)",
    brand: "Apple",
    price: 19900,
    originalPrice: 22900,
    image: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop",
    rating: 4.6,
    reviews: 1890,
    features: ["Spatial Audio", "MagSafe Case", "6 Hours Battery", "Sweat Resistant"],
    discount: 13
  },
  {
    id: 9,
    name: "AirPods Max",
    brand: "Apple",
    price: 59900,
    originalPrice: 64900,
    image: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400&h=400&fit=crop",
    rating: 4.7,
    reviews: 567,
    features: ["Premium Build", "Active Noise Cancellation", "Spatial Audio", "20 Hours Battery"],
    discount: 8
  },
  {
    id: 10,
    name: "Sony WF-1000XM4",
    brand: "Sony",
    price: 19990,
    originalPrice: 24990,
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop",
    rating: 4.5,
    reviews: 1456,
    features: ["Industry Leading ANC", "LDAC Support", "8 Hours Battery", "IPX4"],
    discount: 20
  }
];

const accessories = [
  {
    id: 11,
    name: "20W USB‑C Power Adapter",
    brand: "Apple",
    price: 1599,
    originalPrice: 1990,
    image: "https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2F109a1a511b214cbf8ad40afeefbf09d5?format=webp&width=800",
    rating: 4.6,
    reviews: 1542,
    features: ["20W Fast Charging", "USB‑C", "Overheat Protection"],
    discount: 20
  },
  {
    id: 12,
    name: "Adjustable Mobile Stand",
    brand: "Universal",
    price: 799,
    originalPrice: 999,
    image: "https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2Fd11f2037975d439d86b0fd6ffcb0f901?format=webp&width=800",
    rating: 4.4,
    reviews: 876,
    features: ["Aluminium", "Foldable", "Multi‑angle"],
    discount: 20
  },
  {
    id: 13,
    name: "Qi Wireless Charging Pad",
    brand: "Universal",
    price: 1999,
    originalPrice: 2499,
    image: "https://cdn.builder.io/api/v1/image/assets%2Fd2ba1823517d43d1b55620519f32606b%2F2fc0cf8c311241639f607cfcc95e58f1?format=webp&width=800",
    rating: 4.5,
    reviews: 645,
    features: ["10W/15W", "Type‑C", "LED Indicator"],
    discount: 20
  }
];

interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  brand: string;
  quantity: number;
}

interface WishlistItem { id: number; name: string; price: number; image: string; brand: string }

const ProductCard = ({ product, type, onAddToCart, cartItems, wishlistItems, onToggleWishlist }: {
  product: any;
  type: 'smartphone' | 'airpod' | 'accessory';
  onAddToCart: (product: any) => void;
  cartItems: CartItem[];
  wishlistItems: WishlistItem[];
  onToggleWishlist: (product: any) => void;
}) => {
  const cartItem = cartItems.find(item => item.id === product.id);
  const isWished = wishlistItems.some(w => w.id === product.id);
  const [isAdding, setIsAdding] = useState(false);
  const outOfStock = product.stock !== undefined && product.stock <= 0;

  const handleAddToCart = async () => {
    setIsAdding(true);
    await new Promise(resolve => setTimeout(resolve, 300)); // Small delay for animation
    onAddToCart(product);
    setIsAdding(false);
  };

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-indigo-200">
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <Badge className="bg-red-500 text-white text-xs font-medium">
            {product.discount}% OFF
          </Badge>
        </div>
        { (product.stock !== undefined && product.stock <= 0) && (
          <div className="absolute top-3 left-3 translate-y-8">
            <Badge className="bg-gray-600 text-white text-xs font-medium">Out of Stock</Badge>
          </div>
        )}
        <button
          onClick={(e) => { e.preventDefault(); onToggleWishlist(product); }}
          className={`absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm transition-colors ${isWished ? 'ring-1 ring-red-300' : ''}`}
          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={`w-4 h-4 transition-colors ${isWished ? 'text-red-500 fill-red-500' : 'text-gray-600 hover:text-red-500'}`} />
        </button>
      </div>
      
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">
            {product.brand}
          </span>
          <div className="flex items-center gap-1 ml-auto">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium text-gray-700">{product.rating}</span>
            <span className="text-xs text-gray-500">({product.reviews})</span>
          </div>
        </div>
        
        <h3 className="font-semibold text-gray-900 mb-3 line-clamp-2 group-hover:text-indigo-600 transition-colors">
          {product.name}
        </h3>
        
        <div className="flex flex-wrap gap-1 mb-4">
          {product.features.slice(0, 2).map((feature: string, index: number) => (
            <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
              {feature}
            </span>
          ))}
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-gray-900">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
            </div>
            <span className="text-sm text-gray-500 line-through">
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
        
        {cartItem ? (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 border-indigo-200 text-indigo-600 hover:bg-indigo-50"
              onClick={() => onAddToCart(product)}
              disabled={outOfStock}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add More
            </Button>
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2 min-w-[60px] text-center">
              <span className="text-sm font-medium text-indigo-600">{cartItem.quantity}</span>
            </div>
          </div>
        ) : (
          <Button
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-xl transition-all duration-300 disabled:opacity-50"
            onClick={handleAddToCart}
            disabled={isAdding || outOfStock}
          >
            {isAdding ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Adding...
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
};

function ReviewForm({ onSubmit }: { onSubmit: (name: string, rating: number, comment: string) => void }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState<string>("5");
  const [comment, setComment] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name || !comment) return toast.error('Please fill your name and review');
        onSubmit(name, Number(rating), comment);
        setName(""); setRating("5"); setComment("");
      }}
      className="grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      <div>
        <Label htmlFor="name">Your name</Label>
        <Input id="name" value={name} onChange={(e)=>setName(e.target.value)} className="mt-1 rounded-xl" placeholder="e.g. Om Patel" />
      </div>
      <div>
        <Label>Rating</Label>
        <Select value={rating} onValueChange={setRating}>
          <SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder="Select rating" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="5">5 - Excellent</SelectItem>
            <SelectItem value="4">4 - Good</SelectItem>
            <SelectItem value="3">3 - Average</SelectItem>
            <SelectItem value="2">2 - Poor</SelectItem>
            <SelectItem value="1">1 - Bad</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="md:col-span-3">
        <Label htmlFor="comment">Review</Label>
        <Textarea id="comment" value={comment} onChange={(e)=>setComment(e.target.value)} className="mt-1 rounded-xl" placeholder="Share your experience..." />
      </div>
      <div className="md:col-span-3 flex justify-end">
        <Button type="submit" className="rounded-xl bg-indigo-600 hover:bg-indigo-700">Submit Review</Button>
      </div>
    </form>
  );
}

export default function Index() {
  const navigate = useNavigate();
  const cartDropdownRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [showCartDropdown, setShowCartDropdown] = useState(false);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [showWishlistDropdown, setShowWishlistDropdown] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [sortKey, setSortKey] = useState<string>("relevance");
  const productsRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);

  // Load cart from localStorage on component mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('jjmobile-cart') ?? localStorage.getItem('mobilehub-cart');
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
      const savedWishlist = localStorage.getItem('jjmobile-wishlist');
      if (savedWishlist) {
        setWishlistItems(JSON.parse(savedWishlist));
      }
    } catch (error) {
      console.error('Failed to load cart from localStorage:', error);
    }
  }, []);

  // Save cart & wishlist to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('jjmobile-cart', JSON.stringify(cartItems));
      localStorage.setItem('jjmobile-wishlist', JSON.stringify(wishlistItems));
      localStorage.removeItem('mobilehub-cart');
    } catch (error) {
      console.error('Failed to save cart/wishlist to localStorage:', error);
    }
  }, [cartItems, wishlistItems]);

  // Listen to chatbot intents
  useEffect(() => {
    const onAddToCart = (e: any) => {
      const product = e?.detail;
      if (product) {
        addToCart(product);
        setShowCartDropdown(true);
      }
    };
    const onBrowse = (e: any) => {
      const q = e?.detail?.query || '';
      setSearchQuery(q);
      setActiveCategory('all');
      setTimeout(scrollToProducts, 0);
    };
    const onBrowseCategory = (e: any) => {
      const cat = e?.detail?.category || 'all';
      setActiveCategory(cat);
      setTimeout(scrollToProducts, 0);
    };
    const onCheckout = () => {
      navigate('/checkout');
    };

    window.addEventListener('jj:add-to-cart' as any, onAddToCart as any);
    window.addEventListener('jj:browse' as any, onBrowse as any);
    window.addEventListener('jj:browse-category' as any, onBrowseCategory as any);
    window.addEventListener('jj:checkout' as any, onCheckout as any);

    return () => {
      window.removeEventListener('jj:add-to-cart' as any, onAddToCart as any);
      window.removeEventListener('jj:browse' as any, onBrowse as any);
      window.removeEventListener('jj:browse-category' as any, onBrowseCategory as any);
      window.removeEventListener('jj:checkout' as any, onCheckout as any);
    };
  }, []);

  // Handle click outside cart dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (cartDropdownRef.current && !cartDropdownRef.current.contains(event.target as Node)) {
        setShowCartDropdown(false);
      }
    };

    if (showCartDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCartDropdown]);

  // Quick links helper
  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const scrollToReviews = () => {
    reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const handleQuickLink = (category: 'all' | 'smartphones' | 'airpods' | 'accessories') => {
    setActiveCategory(category);
    setShowMobileNav(false);
    setTimeout(scrollToProducts, 0);
  };

  // Cart management functions
  const addToCart = (product: any) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === product.id);
      
      if (existingItem) {
        toast.success(`Added another ${product.name} to cart!`);
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        toast.success(`${product.name} added to cart!`);
        return [...prev, {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          brand: product.brand,
          quantity: 1
        }];
      }
    });
  };

  const removeFromCart = (productId: number) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === productId);
      
      if (existingItem && existingItem.quantity > 1) {
        return prev.map(item => 
          item.id === productId 
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      } else {
        return prev.filter(item => item.id !== productId);
      }
    });
    toast.success('Item removed from cart');
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  // Wishlist functions
  const toggleWishlist = (product: any) => {
    setWishlistItems(prev => {
      const exists = prev.some(i => i.id === product.id);
      if (exists) {
        toast.success('Removed from wishlist');
        return prev.filter(i => i.id !== product.id);
      } else {
        toast.success('Added to wishlist');
        return [...prev, { id: product.id, name: product.name, price: product.price, image: product.image, brand: product.brand }];
      }
    });
  };
  const removeFromWishlist = (id: number) => setWishlistItems(prev => prev.filter(i => i.id !== id));

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // Fetch products from API (MySQL) with fallback to local data
  const [apiProducts, setApiProducts] = useState<any[] | null>(null);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(false);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoadingProducts(true);
        const list = await fetchProducts();
        if (mounted) setApiProducts(list);
      } catch (e: any) {
        console.warn('Using local products fallback:', e?.message || e);
      } finally { setLoadingProducts(false); }
    })();
    return () => { mounted = false; };
  }, []);

  // Reviews state and helpers
  interface Review { id: string; name: string; rating: number; comment: string; date: string }
  const defaultReviews: Review[] = [
    { id: 'r1', name: 'Aarav S.', rating: 5, comment: 'Great selection and fast delivery. The iPhone I ordered was genuine and the packaging was secure.', date: '2024-06-12' },
    { id: 'r2', name: 'Neha P.', rating: 4, comment: 'Loved the service! AirPods Pro at a good price. Would recommend JJ Mobile to friends.', date: '2024-08-04' },
    { id: 'r3', name: 'Rohan M.', rating: 5, comment: 'Quick checkout and smooth experience. Wireless charger works perfectly.', date: '2024-09-18' },
  ];
  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem('jjmobile-reviews');
      return saved ? JSON.parse(saved) : defaultReviews;
    } catch { return defaultReviews; }
  });
  useEffect(() => {
    try { localStorage.setItem('jjmobile-reviews', JSON.stringify(reviews)); } catch {}
  }, [reviews]);
  const addReview = (name: string, rating: number, comment: string) => {
    const newReview: Review = { id: `rv-${Date.now()}`, name, rating, comment, date: new Date().toISOString().slice(0,10) };
    setReviews(prev => [newReview, ...prev]);
    toast.success('Thanks for your review!');
  };

  // Admin-managed products helpers
  const loadCustomProducts = () => {
    try { return JSON.parse(localStorage.getItem('jjmobile-admin-products') || '[]'); } catch { return []; }
  };
  const loadDisabledIds = () => {
    try { return JSON.parse(localStorage.getItem('jjmobile-admin-disabled') || '[]'); } catch { return []; }
  };
  const getAllProducts = () => {
    if (apiProducts && apiProducts.length > 0) {
      return apiProducts;
    }
    const base = [...smartphones, ...airpods, ...accessories];
    const custom = loadCustomProducts();
    const disabled: number[] = loadDisabledIds();
    return [...base, ...custom].filter((p: any) => !disabled.includes(p.id));
  };
  const inCategory = (p: any, cat: 'smartphones' | 'airpods' | 'accessories' | 'all') => {
    if (cat === 'all') return true;
    if (p.category) {
      if (cat === 'smartphones') return p.category === 'smartphones' || p.category === 'smartphone';
      if (cat === 'airpods') return p.category === 'airpods' || p.category === 'airpod';
      if (cat === 'accessories') return p.category === 'accessories' || p.category === 'accessory';
      return false;
    }
    if (cat === 'smartphones') return p.id <= 6;
    if (cat === 'airpods') return p.id > 6 && p.id <= 10;
    if (cat === 'accessories') return p.id > 10;
    return true;
  };

  const allProductsMemo = getAllProducts();
  const countAll = allProductsMemo.length;
  const countSmartphones = allProductsMemo.filter((p:any) => inCategory(p, 'smartphones')).length;
  const countAirpods = allProductsMemo.filter((p:any) => inCategory(p, 'airpods')).length;
  const countAccessories = allProductsMemo.filter((p:any) => inCategory(p, 'accessories')).length;

  const filteredProducts = () => {
    let products = getAllProducts();

    if (activeCategory !== 'all') {
      products = products.filter((p:any) => inCategory(p, activeCategory as any));
    }

    if (searchQuery) {
      products = products.filter((product: any) =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    const sorted = [...products];
    if (sortKey === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortKey === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortKey === 'rating-desc') {
      sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else if (sortKey === 'discount-desc') {
      sorted.sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0));
    }

    return sorted;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 h-14 whitespace-nowrap">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-base">JJ</span>
              </div>
              <div>
                <h1 className="text-sm md:text-base lg:text-lg font-bold text-gray-900">JJ Mobile</h1>
                <p className="hidden lg:block text-[10px] text-gray-500">Premium Mobile Store</p>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center gap-2 md:gap-3 text-xs md:text-sm text-gray-600">
              <button onClick={() => handleQuickLink('all')} className="hover:text-indigo-600">All</button>
              <button onClick={() => handleQuickLink('smartphones')} className="hover:text-indigo-600">Smartphones</button>
              <button onClick={() => handleQuickLink('airpods')} className="hover:text-indigo-600">Airpods</button>
              <button onClick={() => handleQuickLink('accessories')} className="hover:text-indigo-600">Accessories</button>
              <button onClick={scrollToReviews} className="hover:text-indigo-600">Reviews</button>
              <a href="#contact" className="hover:text-indigo-600">Contact</a>
            </nav>

            <div className="flex items-center gap-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Search smartphones & Airpods..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-32 md:w-44 lg:w-56 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-xl"
                />
              </div>

              {/* Wishlist */}
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl relative"
                  onClick={() => setShowWishlistDropdown(!showWishlistDropdown)}
                >
                  <Heart className="w-4 h-4 mr-2" />
                  <span className="hidden lg:inline">Wishlist</span>
                  <span className="lg:hidden sr-only">Wishlist</span>
                  ({wishlistItems.length})
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {wishlistItems.length}
                    </span>
                  )}
                </Button>
                {showWishlistDropdown && (
                  <div className="absolute right-0 top-12 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-96 overflow-y-auto">
                    {wishlistItems.length === 0 ? (
                      <div className="p-6 text-center text-gray-500">No items in wishlist</div>
                    ) : (
                      <>
                        <div className="p-4 border-b border-gray-100">
                          <h3 className="font-semibold text-gray-900">Wishlist</h3>
                        </div>
                        <div className="p-2">
                          {wishlistItems.map(item => (
                            <div key={item.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg">
                              <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                                <p className="text-xs text-gray-500">{item.brand}</p>
                                <p className="text-sm font-semibold text-indigo-600">₹{item.price.toLocaleString('en-IN')}</p>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="sm" className="px-2" onClick={() => { addToCart(item); }}>
                                  Add
                                </Button>
                                <Button variant="ghost" size="sm" className="px-2" onClick={() => removeFromWishlist(item.id)}>
                                  Remove
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Cart */}
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl relative"
                  onClick={() => setShowCartDropdown(!showCartDropdown)}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  <span className="hidden lg:inline">Cart</span>
                  <span className="lg:hidden sr-only">Cart</span>
                  ({getTotalItems()})
                  {getTotalItems() > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                      {getTotalItems()}
                    </span>
                  )}
                </Button>

                {/* Cart Dropdown */}
                {showCartDropdown && (
                  <div ref={cartDropdownRef} className="absolute right-0 top-12 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-96 overflow-y-auto">
                    {cartItems.length === 0 ? (
                      <div className="p-6 text-center">
                        <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">Your cart is empty</p>
                        <p className="text-sm text-gray-400">Add some products to get started</p>
                      </div>
                    ) : (
                      <>
                        <div className="p-4 border-b border-gray-100">
                          <h3 className="font-semibold text-gray-900">Shopping Cart</h3>
                        </div>
                        <div className="p-2">
                          {cartItems.map(item => (
                            <div key={item.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg">
                              <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                                <p className="text-xs text-gray-500">{item.brand}</p>
                                <p className="text-sm font-semibold text-indigo-600">₹{item.price.toLocaleString('en-IN')}</p>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="w-8 h-8 p-0"
                                  onClick={() => removeFromCart(item.id)}
                                >
                                  <Minus className="w-3 h-3" />
                                </Button>
                                <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="w-8 h-8 p-0"
                                  onClick={() => addToCart({ ...item, id: item.id })}
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="border-t border-gray-100 p-4">
                          <div className="flex justify-between items-center mb-3">
                            <span className="font-semibold text-gray-900">Total:</span>
                            <span className="font-bold text-lg text-indigo-600">₹{getTotalPrice().toLocaleString('en-IN')}</span>
                          </div>
                          <Button
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                            onClick={() => {
                              setShowCartDropdown(false);
                              navigate('/checkout');
                            }}
                          >
                            Proceed to Checkout
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
              
              <div className="relative md:hidden">
                <Button variant="ghost" size="sm" onClick={() => setShowMobileNav(!showMobileNav)}>
                  <Menu className="w-5 h-5" />
                </Button>
                {showMobileNav && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-xl p-2 z-50">
                    <button onClick={() => handleQuickLink('all')} className="w-full text-left px-3 py-2 rounded-lg hover:bg-indigo-50">All</button>
                    <button onClick={() => handleQuickLink('smartphones')} className="w-full text-left px-3 py-2 rounded-lg hover:bg-indigo-50">Smartphones</button>
                    <button onClick={() => handleQuickLink('airpods')} className="w-full text-left px-3 py-2 rounded-lg hover:bg-indigo-50">Airpods</button>
                    <button onClick={() => handleQuickLink('accessories')} className="w-full text-left px-3 py-2 rounded-lg hover:bg-indigo-50">Accessories</button>
                    <button onClick={() => { setShowMobileNav(false); setTimeout(scrollToReviews, 0); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-indigo-50">Reviews</button>
                    <a href="#contact" onClick={() => setShowMobileNav(false)} className="block px-3 py-2 rounded-lg hover:bg-indigo-50">Contact</a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Premium Mobile Store
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-indigo-100">
              Latest Smartphones & Airpods at Best Prices
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Badge className="bg-white/20 text-white text-sm px-4 py-2">Free Delivery</Badge>
              <Badge className="bg-white/20 text-white text-sm px-4 py-2">1 Year Warranty</Badge>
              <Badge className="bg-white/20 text-white text-sm px-4 py-2">EMI Available</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="bg-white border-b border-gray-200 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 gap-3 flex-wrap">
            <div className="flex items-center gap-1 overflow-x-auto">
              {[
                { id: "all", label: "All Products", count: countAll },
                { id: "smartphones", label: "Smartphones", count: countSmartphones },
                { id: "airpods", label: "Airpods", count: countAirpods },
                { id: "accessories", label: "Accessories", count: countAccessories }
              ].map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-6 py-2 rounded-xl font-medium whitespace-nowrap transition-colors ${
                    activeCategory === category.id
                      ? "bg-indigo-600 text-white"
                      : "text-gray-600 hover:text-indigo-600 hover:bg-indigo-50"
                  }`}
                >
                  {category.label} ({category.count})
                </button>
              ))}
            </div>

            <div className="ml-auto">
              <Select value={sortKey} onValueChange={(v) => setSortKey(v)}>
                <SelectTrigger className="w-48 rounded-xl">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">Sort: Featured</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="rating-desc">Rating: High to Low</SelectItem>
                  <SelectItem value="discount-desc">Discount: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Search */}
      <section className="md:hidden bg-white border-b border-gray-200 px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            placeholder="Search smartphones & Airpods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-xl"
          />
        </div>
      </section>

      {/* Products Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div ref={productsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts().map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              type={product.category ? (product.category === 'smartphones' ? 'smartphone' : product.category === 'airpods' ? 'airpod' : 'accessory') : (product.id <= 6 ? 'smartphone' : product.id <= 10 ? 'airpod' : 'accessory')}
              onAddToCart={addToCart}
              cartItems={cartItems}
              wishlistItems={wishlistItems}
              onToggleWishlist={toggleWishlist}
            />
          ))}
        </div>
        
        {filteredProducts().length === 0 && (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <Search className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </main>

      {/* Reviews Section */}
      <section id="reviews" ref={reviewsRef} className="bg-white/70 backdrop-blur-sm border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Customer Reviews</h2>
              <p className="text-gray-600">What buyers say about JJ Mobile</p>
            </div>
            <div className="flex items-center gap-2 text-yellow-500">
              <Star className="w-5 h-5 fill-yellow-400" />
              <span className="font-semibold text-gray-900">
                {(reviews.reduce((a,r)=>a+r.rating,0)/reviews.length).toFixed(1)} / 5
              </span>
              <span className="text-sm text-gray-500">({reviews.length} reviews)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {reviews.slice(0,6).map((rev) => (
              <div key={rev.id} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-semibold text-gray-900">{rev.name}</div>
                  <div className="flex items-center gap-1 text-yellow-500">
                    {Array.from({length:5}).map((_,i)=> (
                      <Star key={i} className={`w-4 h-4 ${i < rev.rating ? 'fill-yellow-400' : 'opacity-30'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">{rev.comment}</p>
                <div className="text-xs text-gray-500 mt-3">{rev.date}</div>
              </div>
            ))}
          </div>

          {/* Add Review */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Write a review</h3>
            <ReviewForm onSubmit={addReview} />
          </div>
        </div>
      </section>

      {/* Mobile sticky checkout bar */}
      {getTotalItems() > 0 && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-t border-gray-200 p-3 flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-600">{getTotalItems()} items</div>
            <div className="text-lg font-semibold text-gray-900">₹{getTotalPrice().toLocaleString('en-IN')}</div>
          </div>
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl" onClick={() => navigate('/checkout')}>
            Checkout
          </Button>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-base">JJ</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold">JJ Mobile</h2>
                  <p className="text-sm text-gray-400">Premium Mobile Store</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm">
                Your trusted destination for premium smartphones and audio accessories.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Support</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Track Order</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Categories</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Smartphones</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Airpods</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Accessories</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Offers</a></li>
              </ul>
            </div>
            
            <div id="contact">
              <h3 className="font-semibold mb-4">Customer Service</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>📞 9601183825</li>
                <li>📧 jjmobile12@gmail.com</li>
                <li>🕒 Mon-Sat 9AM-8PM</li>
                <li>📍 All India Delivery</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 JJ Mobile. All rights reserved. | Built with ❤️ in India</p>
          </div>
        </div>
      </footer>
      <Chatbot />
    </div>
  );
}
