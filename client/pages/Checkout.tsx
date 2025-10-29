import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CreditCard, Truck, Shield, CheckCircle, MapPin, Phone, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import Chatbot from "@/components/Chatbot";

interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  brand: string;
  quantity: number;
}

interface CheckoutProps {
  cartItems?: CartItem[];
  onClearCart?: () => void;
}

export default function Checkout({ cartItems = [], onClearCart }: CheckoutProps) {
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId, setOrderId] = useState("");

  type OrderSnapshot = { items: CartItem[]; subtotal: number; deliveryFee: number; total: number };
  const [orderSnapshot, setOrderSnapshot] = useState<OrderSnapshot | null>(null);
  const WHATSAPP_NUMBER = "919601183825";

  const [customerDetails, setCustomerDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "cod"
  });

  // Get cart data from localStorage if not passed as props
  const [localCartItems, setLocalCartItems] = useState<CartItem[]>(() => {
    if (cartItems.length > 0) return cartItems;
    try {
      const saved = localStorage.getItem('jjmobile-cart') ?? localStorage.getItem('mobilehub-cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const currentCart = cartItems.length > 0 ? cartItems : localCartItems;

  const getTotalPrice = () => {
    return currentCart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    return currentCart.reduce((total, item) => total + item.quantity, 0);
  };

  const getDeliveryFee = () => {
    const total = getTotalPrice();
    return total > 50000 ? 0 : 99; // Free delivery above ₹50,000
  };

  const getFinalTotal = () => {
    return getTotalPrice() + getDeliveryFee();
  };

  const handleInputChange = (field: string, value: string) => {
    setCustomerDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const isFormValid = () => {
    const required = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state', 'pincode'];
    return required.every(field => customerDetails[field as keyof typeof customerDetails].trim() !== '') &&
           customerDetails.email.includes('@') &&
           customerDetails.phone.length >= 10 &&
           customerDetails.pincode.length === 6;
  };

  const handlePlaceOrder = async () => {
    if (!isFormValid()) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    if (currentCart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate order processing
      await new Promise(resolve => setTimeout(resolve, 1200));

      // Snapshot totals BEFORE clearing cart
      const subtotal = getTotalPrice();
      const deliveryFee = getDeliveryFee();
      const total = subtotal + deliveryFee;
      const itemsSnapshot = currentCart.map(i => ({ ...i }));
      setOrderSnapshot({ items: itemsSnapshot, subtotal, deliveryFee, total });

      // Generate order ID
      const newOrderId = `MH${Date.now().toString().slice(-6)}`;
      setOrderId(newOrderId);

      // Clear cart
      localStorage.removeItem('jjmobile-cart');
      localStorage.removeItem('mobilehub-cart');
      if (onClearCart) onClearCart();
      setLocalCartItems([]);

      setOrderComplete(true);
      toast.success("Order placed successfully!");

      // Send WhatsApp message to store owner
      try {
        const customerName = `${customerDetails.firstName} ${customerDetails.lastName}`.trim();
        const itemsText = itemsSnapshot
          .map((item, idx) => `${idx + 1}. ${item.name} x${item.quantity} — ₹${(item.price * item.quantity).toLocaleString('en-IN')}`)
          .join("\n");
        const message = `New order from ${customerName}\nOrder ID: ${newOrderId}\n\nItems:\n${itemsText}\n\nSubtotal: ₹${subtotal.toLocaleString('en-IN')}\nDelivery: ₹${deliveryFee.toLocaleString('en-IN')}\nTotal: ₹${total.toLocaleString('en-IN')}\n\nAddress: ${customerDetails.address}, ${customerDetails.city}, ${customerDetails.state} - ${customerDetails.pincode}\nPhone: ${customerDetails.phone}\nPayment: ${customerDetails.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}`;
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
      } catch {}

    } catch (error) {
      toast.error("Failed to place order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (currentCart.length === 0 && !orderComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
        <Chatbot />
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link to="/" className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">JJ</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">JJ Mobile</h1>
                  <p className="text-xs text-gray-500">Premium Mobile Store</p>
                </div>
              </Link>
            </div>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add some products to your cart before proceeding to checkout</p>
            <Link to="/">
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
        <Chatbot />
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link to="/" className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">JJ</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">JJ Mobile</h1>
                  <p className="text-xs text-gray-500">Premium Mobile Store</p>
                </div>
              </Link>
            </div>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
            <p className="text-gray-600 mb-6">Thank you for your purchase. Your order has been placed successfully.</p>
            
            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Order ID</p>
                  <p className="font-semibold text-gray-900">{orderId}</p>
                </div>
                <div>
                  <p className="text-gray-600">Total Amount</p>
                  <p className="font-semibold text-gray-900">₹{(orderSnapshot?.total ?? getFinalTotal()).toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-gray-600">Payment Method</p>
                  <p className="font-semibold text-gray-900">
                    {customerDetails.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Estimated Delivery</p>
                  <p className="font-semibold text-gray-900">3-5 Business Days</p>
                </div>
              </div>
            </div>

            {orderSnapshot && (
              <div className="text-left bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
                <h3 className="font-semibold text-gray-900 mb-4">Items Ordered</h3>
                <ul className="space-y-2 text-sm">
                  {orderSnapshot.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span className="text-gray-700">{item.name} × {item.quantity}</span>
                      <span className="font-medium">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </li>
                  ))}
                </ul>
                <Separator className="my-4" />
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span>₹{orderSnapshot.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery</span>
                  <span>₹{orderSnapshot.deliveryFee.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-base font-semibold mt-2">
                  <span>Total</span>
                  <span className="text-indigo-600">₹{orderSnapshot.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white" asChild>
                <Link to="/">Continue Shopping</Link>
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  const subtotal = orderSnapshot?.subtotal ?? 0;
                  const deliveryFee = orderSnapshot?.deliveryFee ?? 0;
                  const total = orderSnapshot?.total ?? 0;
                  const itemsText = (orderSnapshot?.items ?? [])
                    .map((item, idx) => `${idx + 1}. ${item.name} x${item.quantity} — ₹${(item.price * item.quantity).toLocaleString('en-IN')}`)
                    .join("\n");
                  const customerName = `${customerDetails.firstName} ${customerDetails.lastName}`.trim();
                  const message = `New order from ${customerName}\nOrder ID: ${orderId}\n\nItems:\n${itemsText}\n\nSubtotal: ₹${subtotal.toLocaleString('en-IN')}\nDelivery: ₹${deliveryFee.toLocaleString('en-IN')}\nTotal: ₹${total.toLocaleString('en-IN')}\n\nPhone: ${customerDetails.phone}`;
                  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
                  window.open(url, '_blank');
                }}
              >
                Send Order to WhatsApp
              </Button>
              <p className="text-sm text-gray-500">
                You will receive order updates via email and SMS
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <Chatbot />
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">JJ</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">JJ Mobile</h1>
                <p className="text-xs text-gray-500">Premium Mobile Store</p>
              </div>
            </Link>

            <Link to="/" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700">
              <ArrowLeft className="w-4 h-4" />
              <span className="font-medium">Back to Shop</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
          <p className="text-gray-600">Complete your order below</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Customer Details */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-indigo-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Customer Details</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={customerDetails.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="Enter first name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={customerDetails.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Enter last name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerDetails.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter email address"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={customerDetails.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="Enter phone number"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-indigo-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Delivery Address</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="address">Street Address *</Label>
                  <Input
                    id="address"
                    value={customerDetails.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Enter street address"
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={customerDetails.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      placeholder="Enter city"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State *</Label>
                    <Input
                      id="state"
                      value={customerDetails.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      placeholder="Enter state"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pincode">PIN Code *</Label>
                    <Input
                      id="pincode"
                      value={customerDetails.pincode}
                      onChange={(e) => handleInputChange('pincode', e.target.value)}
                      placeholder="Enter PIN code"
                      className="mt-1"
                      maxLength={6}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Payment Method</h2>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:border-indigo-300 transition-colors">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={customerDetails.paymentMethod === 'cod'}
                    onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                    className="text-indigo-600"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">Cash on Delivery</div>
                    <div className="text-sm text-gray-600">Pay when your order is delivered</div>
                  </div>
                  <Badge className="bg-green-100 text-green-700">Available</Badge>
                </label>

                <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:border-indigo-300 transition-colors">
                  <input
                    type="radio"
                    name="payment"
                    value="online"
                    checked={customerDetails.paymentMethod === 'online'}
                    onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                    className="text-indigo-600"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">Online Payment</div>
                    <div className="text-sm text-gray-600">UPI, Cards, Net Banking</div>
                  </div>
                  <Badge className="bg-blue-100 text-blue-700">Secure</Badge>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                {currentCart.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.brand}</p>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal ({getTotalItems()} items)</span>
                  <span className="font-medium">₹{getTotalPrice().toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className="font-medium">
                    {getDeliveryFee() === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      `₹${getDeliveryFee()}`
                    )}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span className="text-indigo-600">₹{getFinalTotal().toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <Button
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 disabled:opacity-50"
                  onClick={handlePlaceOrder}
                  disabled={isProcessing || !isFormValid()}
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Processing Order...
                    </>
                  ) : (
                    `Place Order - ₹${getFinalTotal().toLocaleString('en-IN')}`
                  )}
                </Button>

                <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    <span>Secure Checkout</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Truck className="w-3 h-3" />
                    <span>Fast Delivery</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
