import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CartDrawer: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { 
    cart, updateCartQuantity, removeFromCart, 
    formatPrice, appliedCoupon, applyCoupon, removeCoupon,
    setCurrentView, settings 
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  if (!isOpen) return null;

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

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    await applyCoupon(couponInput);
    setCouponLoading(false);
    setCouponInput('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity" onClick={onClose} />
      
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-zinc-900" />
              <h3 className="font-bold text-lg text-zinc-900">Your Shopping Cart</h3>
              <span className="bg-zinc-200 text-zinc-800 text-xs px-2 py-0.5 rounded-full font-bold">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            </div>
            <button onClick={onClose} className="p-2 text-zinc-400 hover:text-zinc-700 transition">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-20 space-y-4">
                <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto text-zinc-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-zinc-900 text-base">Your cart is empty</h4>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto">Discover our best-selling smart projectors and accessories.</p>
                <button
                  onClick={() => { onClose(); setCurrentView('collection'); }}
                  className="mt-4 px-6 py-2.5 bg-zinc-900 text-white text-xs font-semibold rounded-xl hover:bg-zinc-800 transition"
                >
                  Explore Catalog
                </button>
              </div>
            ) : (
              cart.map((item, idx) => {
                const itemPrice = item.product.price + (item.selectedVariant?.priceAdjustment || 0);
                return (
                  <div key={idx} className="flex gap-4 p-4 rounded-2xl border border-zinc-100 bg-zinc-50/50 relative">
                    <img src={item.product.images[0]} alt={item.product.name} className="w-20 h-20 object-cover rounded-xl border border-zinc-200 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-xs text-zinc-900 truncate">{item.product.name}</h4>
                      {item.selectedVariant && (
                        <p className="text-[11px] text-zinc-500 mt-0.5">Variant: <span className="font-medium text-zinc-700">{item.selectedVariant.name}</span></p>
                      )}
                      <p className="text-xs font-bold text-emerald-600 mt-1">{formatPrice(itemPrice)}</p>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-zinc-200 rounded-lg bg-white overflow-hidden">
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.selectedVariant?.id, item.quantity - 1)}
                            className="px-2 py-1 text-zinc-600 hover:bg-zinc-100 text-xs font-bold"
                          >
                            -
                          </button>
                          <span className="px-3 text-xs font-semibold text-zinc-900">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.selectedVariant?.id, item.quantity + 1)}
                            className="px-2 py-1 text-zinc-600 hover:bg-zinc-100 text-xs font-bold"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product.id, item.selectedVariant?.id)}
                          className="text-zinc-400 hover:text-red-600 transition p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer & Checkout */}
          {cart.length > 0 && (
            <div className="p-6 border-t border-zinc-200 bg-zinc-50 space-y-4">
              {/* Coupon Form */}
              <div>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
                    <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold">
                      <Tag className="w-4 h-4" />
                      <span>Code "{appliedCoupon.code}" applied ({appliedCoupon.type === 'PERCENTAGE' ? `${appliedCoupon.value}% OFF` : 'Free Shipping'})</span>
                    </div>
                    <button onClick={removeCoupon} className="text-xs text-red-600 font-bold hover:underline">Remove</button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon code (e.g. ZEROBYTE10)"
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value)}
                      className="bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs flex-1 outline-none uppercase font-mono"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="bg-zinc-900 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-zinc-800 transition"
                    >
                      Apply
                    </button>
                  </form>
                )}
              </div>

              {/* Summary calculations */}
              <div className="space-y-1.5 text-xs text-zinc-600">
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
                  <span className="font-semibold text-zinc-900">
                    {shippingFee === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : formatPrice(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-zinc-900 pt-2 border-t border-zinc-200">
                  <span>Total</span>
                  <span className="text-emerald-600 text-base">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              <button
                onClick={() => { onClose(); setCurrentView('checkout'); }}
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-lg"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
