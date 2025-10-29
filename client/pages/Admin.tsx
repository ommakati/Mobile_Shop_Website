import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { fetchProducts, createProductApi, updateProductApi, deleteProductApi, ProductDTO, seedDefaultsApi } from "@/lib/api";
import Chatbot from "@/components/Chatbot";

interface AdminProduct {
  id: number;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  image: string;
  rating?: number;
  reviews?: number;
  features: string[];
  discount?: number;
  category: 'smartphones' | 'airpods' | 'accessories';
  stock?: number;
  isCustom?: boolean;
}

const ADMIN_EMAIL = "admin@jjmobile.com";
const ADMIN_PASSWORD = "jjmobile123";

function getCustomProducts(): AdminProduct[] {
  try {
    return JSON.parse(localStorage.getItem('jjmobile-admin-products') || '[]') as AdminProduct[];
  } catch { return []; }
}
function setCustomProducts(products: AdminProduct[]) {
  try { localStorage.setItem('jjmobile-admin-products', JSON.stringify(products)); } catch {}
}
function getDisabledIds(): number[] {
  try { return JSON.parse(localStorage.getItem('jjmobile-admin-disabled') || '[]') as number[]; } catch { return []; }
}
function setDisabledIds(ids: number[]) {
  try { localStorage.setItem('jjmobile-admin-disabled', JSON.stringify(ids)); } catch {}
}

async function readImageFile(file: File, maxSize = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let width = img.width;
      let height = img.height;
      if (width > height && width > maxSize) {
        height = Math.round(height * (maxSize / width));
        width = maxSize;
      } else if (height >= width && height > maxSize) {
        width = Math.round(width * (maxSize / height));
        height = maxSize;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) { URL.revokeObjectURL(url); return reject(new Error('Canvas not supported')); }
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      URL.revokeObjectURL(url);
      resolve(dataUrl);
    };
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}

export default function Admin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState<boolean>(() => localStorage.getItem('jjmobile-admin-auth') === 'true');

  const [form, setForm] = useState<AdminProduct>({
    id: 0,
    name: "",
    brand: "",
    price: 0,
    originalPrice: 0,
    image: "",
    rating: 4.5,
    reviews: 0,
    features: [],
    discount: 0,
    category: 'smartphones',
    stock: 10,
    isCustom: true,
  });

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<AdminProduct | null>(null);

  // Load products from DB when authed
  useEffect(() => {
    let mounted = true;
    if (!authed) return;
    (async () => {
      try {
        const list = await fetchProducts();
        if (!mounted) return;
        setProducts(list as any);
      } catch (e: any) {
        toast.error('Failed to load products');
      }
    })();
    return () => { mounted = false; };
  }, [authed]);

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      localStorage.setItem('jjmobile-admin-auth', 'true');
      setAuthed(true);
      toast.success('Logged in');
    } else {
      toast.error('Invalid credentials');
    }
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.brand || !form.price || !form.originalPrice || !form.image) {
      return toast.error('Please fill all required fields');
    }
    try {
      const payload: ProductDTO = { ...form };
      const { id } = await createProductApi(payload);
      setProducts(prev => [{ ...form, id }, ...prev]);
      toast.success('Product added');
    } catch (err: any) {
      toast.error('Failed to add product');
      return;
    }
    setForm({
      id: 0,
      name: "",
      brand: "",
      price: 0,
      originalPrice: 0,
      image: "",
      rating: 4.5,
      reviews: 0,
      features: [],
      discount: 0,
      category: 'smartphones',
      stock: 10,
      isCustom: true,
    });
  };

  const deleteProduct = async (p: AdminProduct) => {
    try {
      await deleteProductApi(p.id);
      setProducts(prev => prev.filter(x => x.id !== p.id));
      toast.success('Deleted product');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const updateStock = async (p: AdminProduct, stock: number) => {
    setProducts(prev => prev.map(x => x.id === p.id ? { ...x, stock } : x));
    try { await updateProductApi(p.id, { stock }); } catch { toast.error('Failed to update stock'); }
  };

  const startEdit = (p: AdminProduct) => {
    setEditingId(p.id);
    setEditForm({ ...p });
  };
  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(null);
  };
  const saveEdit = async () => {
    if (!editForm || editingId === null) return;
    if (!editForm.name || !editForm.brand || !editForm.price || !editForm.originalPrice || !editForm.image) {
      return toast.error('Please fill all required fields');
    }
    const discount = editForm.discount && editForm.discount > 0 ? editForm.discount : Math.max(0, Math.round((1 - (editForm.price / editForm.originalPrice)) * 100));
    try {
      await updateProductApi(editingId, { ...editForm, discount });
      setProducts(prev => prev.map(x => x.id === editingId ? { ...(editForm as AdminProduct), discount } : x));
      toast.success('Product updated');
      cancelEdit();
    } catch {
      toast.error('Failed to update');
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold mb-2 text-gray-900">Admin Login</h1>
          <p className="text-sm text-gray-500 mb-6">Access JJ Mobile admin panel</p>
          <form onSubmit={login} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@jjmobile.com" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" className="mt-1 rounded-xl" />
            </div>
            <div className="flex items-center justify-between">
              <Button type="submit" className="rounded-xl bg-indigo-600 hover:bg-indigo-700">Login</Button>
              <Button type="button" variant="outline" className="rounded-xl" onClick={()=>navigate('/')}>Back to Store</Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <h1 className="text-lg font-bold">JJ Mobile • Admin Panel</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="rounded-xl" onClick={async()=>{
              try { const res = await seedDefaultsApi(); toast.success(`Seeded ${res.inserted} products to MySQL`); }
              catch (e:any) { toast.error('Seeding failed. Check DB connection.'); }
            }}>Seed DB (defaults)</Button>
            <Button variant="outline" className="rounded-xl" onClick={()=>navigate('/')}>View Store</Button>
            <Button className="rounded-xl bg-red-600 hover:bg-red-700" onClick={()=>{ localStorage.removeItem('jjmobile-admin-auth'); setAuthed(false); }}>Logout</Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-1 bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4">Add Product</h2>
            <form onSubmit={addProduct} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label htmlFor="brand">Brand</Label>
                <Input id="brand" value={form.brand} onChange={e=>setForm({...form, brand:e.target.value})} className="mt-1 rounded-xl" />
              </div>
              <div>
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v: any)=>setForm({...form, category: v})}>
                  <SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="smartphones">Smartphones</SelectItem>
                    <SelectItem value="airpods">Airpods</SelectItem>
                    <SelectItem value="accessories">Accessories</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="price">Price (₹)</Label>
                  <Input id="price" type="number" value={form.price} onChange={e=>setForm({...form, price: Number(e.target.value)})} className="mt-1 rounded-xl" />
                </div>
                <div>
                  <Label htmlFor="originalPrice">Original (₹)</Label>
                  <Input id="originalPrice" type="number" value={form.originalPrice} onChange={e=>setForm({...form, originalPrice: Number(e.target.value)})} className="mt-1 rounded-xl" />
                </div>
              </div>
              <div>
                <Label htmlFor="image">Product Image</Label>
                <input
                  id="image"
                  type="file"
                  accept="image/*"
                  className="mt-1 block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const dataUrl = await readImageFile(file);
                      setForm({ ...form, image: dataUrl });
                      toast.success('Image loaded');
                    } catch {
                      toast.error('Failed to process image');
                    }
                  }}
                />
                {form.image && (
                  <div className="mt-2">
                    <img src={form.image} alt="Preview" className="w-24 h-24 object-cover rounded-lg border" />
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="features">Features (comma separated)</Label>
                <Textarea id="features" value={form.features.join(', ')} onChange={e=>setForm({...form, features: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} className="mt-1 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="stock">Stock</Label>
                  <Input id="stock" type="number" value={form.stock ?? 0} onChange={e=>setForm({...form, stock: Number(e.target.value)})} className="mt-1 rounded-xl" />
                </div>
                <div>
                  <Label htmlFor="rating">Rating</Label>
                  <Input id="rating" type="number" step="0.1" value={form.rating ?? 4.5} onChange={e=>setForm({...form, rating: Number(e.target.value)})} className="mt-1 rounded-xl" />
                </div>
              </div>
              <Button type="submit" className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700">Add Product</Button>
            </form>
          </section>

          <section className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4">Manage Products</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Brand</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 pr-4">Price</th>
                    <th className="py-2 pr-4">Stock</th>
                    <th className="py-2 pr-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr><td colSpan={6} className="py-6 text-center text-gray-500">No custom products yet</td></tr>
                  ) : (
                    products.map(p => (
                      <tr key={p.id} className="border-t border-gray-100">
                        {editingId === p.id && editForm ? (
                          <>
                            <td className="py-2 pr-4"><Input className="h-8 rounded-lg" value={editForm.name} onChange={e=>setEditForm({ ...editForm, name: e.target.value })} /></td>
                            <td className="py-2 pr-4"><Input className="h-8 rounded-lg" value={editForm.brand} onChange={e=>setEditForm({ ...editForm, brand: e.target.value })} /></td>
                            <td className="py-2 pr-4 capitalize">
                              <Select value={editForm.category} onValueChange={(v:any)=>setEditForm({ ...editForm, category: v })}>
                                <SelectTrigger className="h-8 rounded-lg"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="smartphones">Smartphones</SelectItem>
                                  <SelectItem value="airpods">Airpods</SelectItem>
                                  <SelectItem value="accessories">Accessories</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="py-2 pr-4">
                              <div className="grid grid-cols-2 gap-2">
                                <Input type="number" className="h-8 rounded-lg" value={editForm.price} onChange={e=>setEditForm({ ...editForm, price: Number(e.target.value) })} />
                                <Input type="number" className="h-8 rounded-lg" value={editForm.originalPrice} onChange={e=>setEditForm({ ...editForm, originalPrice: Number(e.target.value) })} />
                              </div>
                            </td>
                            <td className="py-2 pr-4"><Input type="number" className="w-24 h-8 rounded-lg" value={editForm.stock ?? 0} onChange={e=>setEditForm({ ...editForm, stock: Number(e.target.value) })} /></td>
                            <td className="py-2 pr-4">
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-2">
                                  <Button size="sm" className="rounded-lg bg-indigo-600 hover:bg-indigo-700" onClick={saveEdit}>Save</Button>
                                  <Button size="sm" variant="outline" className="rounded-lg" onClick={cancelEdit}>Cancel</Button>
                                  <Button size="sm" variant="outline" className="rounded-lg" onClick={()=>deleteProduct(p)}>Delete</Button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                  <div>
                                    <Label>Image</Label>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="mt-1 block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        try {
                                          const dataUrl = await readImageFile(file);
                                          setEditForm({ ...editForm, image: dataUrl });
                                          toast.success('Image updated');
                                        } catch {
                                          toast.error('Failed to process image');
                                        }
                                      }}
                                    />
                                    {editForm.image && (
                                      <div className="mt-2">
                                        <img src={editForm.image} alt="Preview" className="w-20 h-20 object-cover rounded-lg border" />
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <Label>Rating</Label>
                                    <Input type="number" step="0.1" className="h-8 rounded-lg mt-1" value={editForm.rating ?? 4.5} onChange={e=>setEditForm({ ...editForm, rating: Number(e.target.value) })} />
                                  </div>
                                  <div>
                                    <Label>Discount (%)</Label>
                                    <Input type="number" className="h-8 rounded-lg mt-1" value={editForm.discount ?? 0} onChange={e=>setEditForm({ ...editForm, discount: Number(e.target.value) })} />
                                  </div>
                                  <div className="md:col-span-3">
                                    <Label>Features (comma separated)</Label>
                                    <Textarea className="rounded-lg mt-1" value={editForm.features.join(', ')} onChange={e=>setEditForm({ ...editForm, features: e.target.value.split(',').map(s=>s.trim()).filter(Boolean) })} />
                                  </div>
                                </div>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="py-2 pr-4 font-medium text-gray-900">{p.name}</td>
                            <td className="py-2 pr-4">{p.brand}</td>
                            <td className="py-2 pr-4 capitalize">{p.category}</td>
                            <td className="py-2 pr-4">₹{p.price.toLocaleString('en-IN')}</td>
                            <td className="py-2 pr-4">
                              <Input type="number" className="w-24 h-8 rounded-lg" value={p.stock ?? 0} onChange={e => updateStock(p, Number(e.target.value))} />
                            </td>
                            <td className="py-2 pr-4">
                              <div className="flex items-center gap-2">
                                <Button size="sm" variant="outline" className="rounded-lg" onClick={()=>startEdit(p)}>Edit</Button>
                                <Button size="sm" variant="outline" className="rounded-lg" onClick={()=>deleteProduct(p)}>Delete</Button>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-6 text-sm text-gray-500">
              <p>To hide a default product, open it in the store and use the Admin "Hide" action here after adding overrides will be supported later.</p>
            </div>
          </section>
        </div>
      </main>
      <Chatbot />
    </div>
  );
}
