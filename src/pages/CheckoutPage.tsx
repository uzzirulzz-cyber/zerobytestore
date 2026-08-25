import React, { useState } from 'react';
import { ShieldCheck, Truck, CreditCard, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';

export const CheckoutPage: React.FC = () => {
  const { cart, formatPrice, appliedCoupon, settings, clearCart, setCurrentView } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Islamabad');
  const [province, setProvince] = useState('Islamabad Capital Territory');
  const [postalCode, setPostalCode] = useState('44000');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price + (item.selectedVariant?.priceAdjustment || 0)) * item.quantity, 0);
  
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'PERCENTAGE') {
      discountAmount = (subtotal * appliedCoupon.value) / 100;
    } else if (appliedCoupon.type === 'FIXED') {
      discountAmount = appliedCoupon.value;
    }
  }

  const shippingFee = subtotal >= (settings?.freeShippingThreshold || 10000) || appliedCoupon?.type === 'FREE_SHIPPING' ? 0 : (settings?.standardShippingFee || 300);
  const grandTotal = Math.max(0, subtotal - discountAmount) + shippingFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !email || !phone || !address || !city) {
      alert('Please fill in all required shipping fields.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          email,
          phone,
          shippingAddress: { address, city, province, postalCode, country: 'Pakistan' },
          items: cart.map(item => ({
            productId: item.product.id,
            name: item.product.name,
            price: item.product.price + (item.selectedVariant?.priceAdjustment || 0),
            quantity: item.quantity,
            variant: item.selectedVariant?.name,
            image: item.product.images[0]
          })),
          subtotal,
          discount: discountAmount,
          shippingFee,
          total: grandTotal,
          paymentMethod,
          notes
        })
      });

      const data = await res.json();
      if (data.success) {
        setPlacedOrder(data.data);
        clearCart();
      } else {
        alert(data.error?.message || 'Failed to place order');
      }
    } catch {
      alert('Network error while placing order');
    } finally {
      setLoading(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-extrabold text-zinc-900">Order Placed Successfully!</h1>
        <p className="text-xs text-zinc-600 max-w-md mx-auto leading-relaxed">
          Thank you for shopping with Zerobyte Store. Your order number is <strong className="text-zinc-900">{placedOrder.orderNumber}</strong>. We have sent a confirmation email to <span className="font-semibold">{placedOrder.email}</span>.
        </p>

        <div className="bg-zinc-50 border border-zinc-200 rounded-3xl p-6 text-left max-w-lg mx-auto space-y-3">
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">Total Amount:</span>
            <span className="font-bold text-emerald-600">{formatPrice(placedOrder.total)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">Payment Method:</span>
            <span className="font-semibold text-zinc-800">{placedOrder.paymentMethod}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">Shipping City:</span>
            <span className="font-semibold text-zinc-800">{placedOrder.shippingAddress.city}</span>
          </div>
        </div>

        <div className="flex justify-center gap-4 pt-4">
          <button
            onClick={() => setCurrentView('home')}
            className="bg-zinc-900 text-white font-bold px-8 py-3.5 rounded-xl text-xs hover:bg-zinc-800 transition shadow-lg"
          >
            Return to Homepage
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-xl font-bold text-zinc-900">Your cart is empty</h2>
        <button onClick={() => setCurrentView('collection')} className="px-6 py-3 bg-zinc-900 text-white text-xs font-bold rounded-xl">
          Back to Store
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <button onClick={() => setCurrentView('collection')} className="flex items-center gap-2 text-xs font-semibold text-zinc-600 hover:text-black">
        <ArrowLeft className="w-4 h-4" /> Back to Shopping
      </button>

      <h1 className="text-3xl font-extrabold text-zinc-900">Secure Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Form */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-8">
          {/* Customer info */}
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-zinc-900 uppercase tracking-wider">1. Customer Information</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  placeholder="e.g. Usman Ali"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="usman@example.com"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Phone Number (Pakistan)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-zinc-900 uppercase tracking-wider">2. Shipping Address (Pakistan)</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Street Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="House #, Street name, Area"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Province</label>
                  <input
                    type="text"
                    value={province}
                    onChange={e => setProvince(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Postal Code</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={e => setPostalCode(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-zinc-900 uppercase tracking-wider">3. Payment Method</h3>
            <div className="space-y-3">
              <label className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition ${paymentMethod === 'Cash on Delivery' ? 'border-emerald-600 bg-emerald-50/50' : 'border-zinc-200'}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'Cash on Delivery'}
                  onChange={() => setPaymentMethod('Cash on Delivery')}
                  className="text-emerald-600 focus:ring-emerald-500"
                />
                <div>
                  <span className="font-bold text-xs text-zinc-900 block">Cash on Delivery (COD)</span>
                  <span className="text-[11px] text-zinc-500">Pay securely with cash when your package arrives at your door.</span>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition ${paymentMethod === 'Bank Transfer' ? 'border-emerald-600 bg-emerald-50/50' : 'border-zinc-200'}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'Bank Transfer'}
                  onChange={() => setPaymentMethod('Bank Transfer')}
                  className="text-emerald-600 focus:ring-emerald-500"
                />
                <div>
                  <span className="font-bold text-xs text-zinc-900 block">Direct Bank Transfer / Easypaisa / SadaPay</span>
                  <span className="text-[11px] text-zinc-500">Transfer directly to our official corporate bank account.</span>
                </div>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-6 rounded-2xl text-sm transition shadow-xl"
          >
            {loading ? 'Processing Order...' : `Place Order • ${formatPrice(grandTotal)}`}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-xs space-y-6">
            <h3 className="font-bold text-sm text-zinc-900 uppercase tracking-wider">Order Summary</h3>
            <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
              {cart.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <img src={item.product.images[0]} alt="" className="w-16 h-16 object-cover rounded-xl border border-zinc-200 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-xs text-zinc-900 truncate">{item.product.name}</h4>
                    <p className="text-[11px] text-zinc-500">Qty: {item.quantity}</p>
                    <p className="text-xs font-bold text-emerald-600 mt-0.5">{formatPrice((item.product.price + (item.selectedVariant?.priceAdjustment || 0)) * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t border-zinc-100 text-xs text-zinc-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-zinc-900">{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount</span>
                  <span>- {formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-zinc-900">{shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-zinc-900 pt-3 border-t border-zinc-100">
                <span>Total Amount</span>
                <span className="text-emerald-600 text-base">{formatPrice(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
