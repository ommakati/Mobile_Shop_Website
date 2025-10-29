import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, MessageCircle, Send, X, Loader2, Phone, Mail, Shield, Truck, Star } from "lucide-react";

interface Product {
  id: number;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  image: string;
  rating?: number;
  reviews?: number;
  features?: string[];
  discount?: number;
  category?: string;
  stock?: number;
}

interface Message {
  id: string;
  role: "user" | "bot";
  text: string;
  time: number;
}

import { defaultProducts } from "@shared/catalog";

async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch("/api/products");
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const list = (data?.products || []) as Product[];
    return (Array.isArray(list) && list.length > 0) ? list : (defaultProducts as any);
  } catch {
    return (defaultProducts as any);
  }
}

function formatPriceINR(n: number) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

type IntentAction =
  | { type: "add_to_cart"; payload: { product: Product } }
  | { type: "browse"; payload: { query: string } }
  | { type: "browse_category"; payload: { category: "all" | "smartphones" | "airpods" | "accessories" } }
  | { type: "checkout" }
  | undefined;

function intentReply(input: string, products: Product[]): { reply: string; suggestions: string[]; action?: IntentAction } {
  const text = input.toLowerCase().trim();
  const suggestions = [
    "Delivery time",
    "Warranty",
    "Payment methods",
    "Show smartphones",
  ];

  // greeting
  if (/^(hi|hello|hey|namaste|hii|yo)\b/.test(text)) {
    return {
      reply: "Hi 👋 Welcome to JJ Mobile! Looking for a new phone? Ask about prices, EMI, delivery, or say ‘Show smartphones’.",
      suggestions,
    };
  }

  // contact / talk to human
  if (/contact|phone|call|email|whatsapp|human|agent|support/.test(text)) {
    return {
      reply:
        "Sure, connecting you with our support team. You can reach us at 📞 9601183825 or 📧 jjmobile12@gmail.com. For instant help tap ‘Chat on WhatsApp’ below.",
      suggestions,
    };
  }

  // delivery / shipping
  if (/deliver|shipping|ship|when.*arriv|how long|days|time/.test(text)) {
    return {
      reply:
        "Delivery across India in 3–5 business days. Orders above ₹50,000 get FREE delivery. You’ll receive tracking details after dispatch.",
      suggestions,
    };
  }

  // warranty / returns
  if (/warranty|guarantee|return|replace|refund|return policy/.test(text)) {
    return {
      reply:
        "Yes, returns are allowed within 7 days ✅ and all new devices include a 1‑year manufacturer warranty.",
      suggestions,
    };
  }

  // payment / EMI
  if (/emi|installment|monthly/.test(text)) {
    return {
      reply: "Yes ✅ We offer EMI starting at ₹2,999/month via leading banks. Exact EMI depends on the cart total and bank offers.",
      suggestions,
    };
  }
  if (/payment|pay|upi|card|net ?bank|cod|cash on delivery/.test(text)) {
    return {
      reply:
        "We accept UPI, cards, net‑banking, and Cash on Delivery (COD). You can choose the method on the checkout page.",
      suggestions,
    };
  }

  // store hours
  if (/open|close|timing|hours/.test(text)) {
    return {
      reply: "Store support hours: Mon–Sat 9AM–8PM. Online orders are accepted 24×7.",
      suggestions,
    };
  }

  // track order
  if (/track|tracking|order\s?#?\d+|status/.test(text)) {
    const match = text.match(/#?(\d{3,})/);
    const id = match ? match[1] : "your order";
    return {
      reply: `Order #${id} is shipped and will arrive tomorrow. You’ll also get SMS/WhatsApp updates.`,
      suggestions,
    };
  }

  // reset password / account help
  if (/forgot.*password|reset.*password|account help/.test(text)) {
    return {
      reply: "No worries! Reply with your registered email and we’ll send password reset instructions right away.",
      suggestions,
    };
  }

  // compare products
  if (/compare|vs|versus/.test(text)) {
    const parts = text.replace(/compare|vs|versus/g, " ").split(/\s+and\s+|\s{2,}|\s,\s/).map(s=>s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const pick = (q: string) => products.find(p => p.name.toLowerCase().includes(q)) || products.find(p => (p.brand||"").toLowerCase().includes(q));
      const a = pick(parts[0]);
      const b = pick(parts[1]);
      if (a && b) {
        const aFeat = (a.features||[]).slice(0,2).join(", ");
        const bFeat = (b.features||[]).slice(0,2).join(", ");
        return {
          reply: `Comparison: ${a.name} — ${formatPriceINR(a.price)}, ${aFeat} | ${b.name} — ${formatPriceINR(b.price)}, ${bFeat}.`,
          suggestions,
        };
      }
    }
  }

  // show categories
  if (/show (all|smartphones|phones|airpods|accessories)|smartphones|phones|airpods|accessories/.test(text)) {
    const cat = text.includes("airpods")
      ? "airpods"
      : text.includes("accessor")
      ? "accessories"
      : text.includes("smart") || text.includes("phone")
      ? "smartphones"
      : "all" as const;
    const list = products.filter((p) => (cat === "all" ? true : (p.category || "").toLowerCase().includes(cat)));
    const top = list.slice(0, 3);
    if (top.length) {
      const lines = top.map((p) => `• ${p.name} — ${formatPriceINR(p.price)} (${p.discount ? `${p.discount}% OFF` : ""})`).join("\n");
      return {
        reply: `Here are some ${cat === "all" ? "popular" : cat} picks:\n${lines}\n\nYou can add from the catalog below.`,
        suggestions,
        action: { type: "browse_category", payload: { category: cat } },
      };
    }
  }

  // accessories (e.g., phone covers)
  if (/cover|case|phone cover|phone case/.test(text)) {
    return {
      reply: "Yes! We have covers for iPhone, Samsung, OnePlus, and more. Showing accessories.",
      suggestions,
      action: { type: "browse_category", payload: { category: "accessories" } },
    };
  }

  // add to cart intent
  if (/add .* to cart|add to cart|buy now|i want .*/.test(text)) {
    const stop = new Set(["add","to","cart","now","buy","i","want"]);
    const tokens = text.split(/[^a-z0-9+]+/).filter(Boolean).filter(w=>!stop.has(w));
    const byName = products.find((p) => {
      const name = p.name.toLowerCase();
      return tokens.every((w) => name.includes(w));
    });
    if (byName) {
      return {
        reply: `Done ✅ ${byName.name} has been added to your cart.`,
        suggestions,
        action: { type: "add_to_cart", payload: { product: byName } },
      };
    }
  }

  // place order intent
  if (/place (my )?order|checkout|buy all/.test(text)) {
    return {
      reply: "Great! Please provide delivery details to complete your order.",
      suggestions,
      action: { type: "checkout" },
    };
  }

  // product price lookup by fuzzy name
  const stop = new Set(["price","mobile","phone","cost","how","much","what","is","the","of","tell","show"]);
  const tokens = text.split(/[^a-z0-9+]+/).filter(Boolean).filter(w=>!stop.has(w));
  const byName = products.find((p) => {
    const name = p.name.toLowerCase();
    if (text.includes(name)) return true;
    return tokens.length > 0 && tokens.every((w) => name.includes(w));
  });
  if (byName) {
    return {
      reply: `${byName.name} is priced at ${formatPriceINR(byName.price)}${byName.discount ? ` (save ${byName.discount}% vs MRP ${formatPriceINR(byName.originalPrice)})` : ""}.`,
      suggestions,
    };
  }

  // brand hints and browsing
  const byBrand = products.filter((p) => text.includes((p.brand || "").toLowerCase()) || /samsung|apple|oneplus|google|xiaomi|nothing/.test(text));
  if (byBrand.length) {
    const lines = byBrand.slice(0, 3).map((p) => `• ${p.name} — ${formatPriceINR(p.price)}`).join("\n");
    const brand = (byBrand[0].brand || "").toLowerCase();
    return { reply: `Here are the latest ${byBrand[0].brand} models:\n${lines}`, suggestions, action: { type: "browse", payload: { query: byBrand[0].brand || "" } } };
  }

  return {
    reply:
      "I can help with products, prices, EMI, delivery, warranty, and orders. Try: ‘Delivery time’, ‘Warranty’, ‘Show smartphones’, or ask for a product by name.",
    suggestions,
  };
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const raw = localStorage.getItem("jjmobile-chat");
      return raw ? (JSON.parse(raw) as Message[]) : [];
    } catch {
      return [];
    }
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem("jjmobile-chat", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    (async () => {
      const list = await fetchProducts();
      setProducts(list || []);
    })();
  }, []);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [open, messages]);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        { id: `m-${Date.now()}`, role: "bot", text: "Hi 👋 Welcome to JJ Mobile! Looking for a new phone? Ask about prices, EMI, delivery or say ‘Show smartphones’.", time: Date.now() },
      ]);
    }
  }, []);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content) return;
    setInput("");
    const user: Message = { id: `u-${Date.now()}`, role: "user", text: content, time: Date.now() };
    setMessages((m) => [...m, user]);
    setSending(true);
    await new Promise((r) => setTimeout(r, 300));
    const result = intentReply(content, products);
    const bot: Message = { id: `b-${Date.now()}`, role: "bot", text: result.reply, time: Date.now() };
    setMessages((m) => [...m, bot]);

    // perform side effects via custom DOM events so the main app can react
    try {
      if (result.action?.type === "add_to_cart") {
        window.dispatchEvent(new CustomEvent("jj:add-to-cart", { detail: result.action.payload.product }));
      } else if (result.action?.type === "browse") {
        window.dispatchEvent(new CustomEvent("jj:browse", { detail: { query: result.action.payload.query } }));
      } else if (result.action?.type === "browse_category") {
        window.dispatchEvent(new CustomEvent("jj:browse-category", { detail: { category: result.action.payload.category } }));
      } else if (result.action?.type === "checkout") {
        window.dispatchEvent(new CustomEvent("jj:checkout"));
      }
    } catch {}

    setSending(false);
  };

  const quick = [
    "Delivery time",
    "Warranty",
    "Payment methods",
    "Show smartphones",
    "Contact",
  ];

  return (
    <div className="fixed bottom-4 right-4 z-[60]">
      {open && (
        <div className="mb-3 w-[92vw] max-w-sm bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">JJ Assistant</div>
                <div className="text-[11px] text-white/80">Ask anything about JJ Mobile</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="p-1.5 rounded-lg hover:bg-white/10">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div ref={listRef} className="max-h-80 overflow-y-auto px-3 py-3 space-y-2">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                  m.role === "user" ? "bg-indigo-600 text-white rounded-br-none" : "bg-gray-100 text-gray-900 rounded-bl-none"
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {!sending ? null : (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-600 rounded-2xl rounded-bl-none px-3 py-2 text-sm flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Typing…
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 mt-2">
              {quick.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="text-xs px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-left"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="mt-3 text-[11px] text-gray-500 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1"><Truck className="w-3 h-3" /> 3–5 day delivery</span>
              <span className="inline-flex items-center gap-1"><Shield className="w-3 h-3" /> 1‑year warranty</span>
              <span className="inline-flex items-center gap-1"><Star className="w-3 h-3" /> Genuine products</span>
            </div>
          </div>

          <div className="px-3 pb-3 pt-1">
            <div className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Type your message…"
                className="rounded-xl"
              />
              <Button onClick={() => send()} disabled={sending || !input.trim()} className="rounded-xl bg-indigo-600 hover:bg-indigo-700">
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <div className="mt-2 text-xs text-gray-500 flex items-center gap-3">
              <a
                href="https://wa.me/919601183825"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700"
              >
                Chat on WhatsApp
              </a>
              <span className="inline-flex items-center gap-1 text-gray-400">
                <Phone className="w-3 h-3" /> 9601183825
              </span>
              <span className="inline-flex items-center gap-1 text-gray-400">
                <Mail className="w-3 h-3" /> jjmobile12@gmail.com
              </span>
            </div>
          </div>
        </div>
      )}

      <Button
        onClick={() => setOpen((v) => !v)}
        className="rounded-full w-12 h-12 p-0 shadow-lg bg-indigo-600 hover:bg-indigo-700"
        aria-label="Open chat"
        title="Chat with JJ Assistant"
      >
        <MessageCircle className="w-5 h-5" />
      </Button>
    </div>
  );
}
