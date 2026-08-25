import React, { useState } from 'react';
import { X, Star, ShoppingBag, Eye, Heart, Check } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

export const QuickViewModal: React.FC<{ product: Product | null; onClose: () => void }> = ({ product, onClose }) => {
  if (!product) return null;

  const { formatPrice, addToCart, toggleWishlist, isInWishlist, setSelectedProductId, setCurrentView } = useStore();
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0]);
  const [quantity, setQuantity] = useState(1);

  const finalPrice = product.price + (selectedVariant?.priceAdjustment || 0);
  const inWish = isInWishlist(product.id);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity" onClick={onClose} />
      
      <div className="relative bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl z-10 animate-fadeIn">
        <button onClick={onClose} className="absolute top-4 right-4 p-2.5 rounded-full bg-zinc-100 text-zinc-600 hover:bg-zinc-200 transition z-20">
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image */}
          <div className="bg-zinc-100 p-6 flex items-center justify-center relative">
            <img src={product.images[0]} alt={product.name} className="w-full h-80 object-cover rounded-2xl shadow-md" />
            {product.isSale && (
              <span className="absolute top-8 left-8 bg-red-600 text-white font-extrabold text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                Sale
              </span>
            )}
          </div>

          {/* Details */}
          <div className="p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-2">
                <span>{product.brand}</span>
                <span>SKU: {product.sku}</span>
              </div>

              <h2 className="text-xl font-extrabold text-zinc-900 leading-tight mb-3">{product.name}</h2>

              {/* Rating */}
              <div className="flex items-center gap-1.5 mb-4">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} />
                  ))}
                </div>
                <span className="text-xs font-bold text-zinc-800">{product.rating}</span>
                <span className="text-xs text-zinc-400">({product.reviewCount} reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-2xl font-extrabold text-emerald-600">{formatPrice(finalPrice)}</span>
                {product.compareAtPrice && (
                  <span className="text-sm font-medium text-zinc-400 line-through">{formatPrice(product.compareAtPrice)}</span>
                )}
              </div>

              <p className="text-xs text-zinc-600 leading-relaxed mb-6">{product.shortDescription}</p>

              {/* Variants */}
              {product.variants && product.variants.length > 0 && (
                <div className="mb-6">
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-2">Select Variant</label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map(v => (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                          selectedVariant?.id === v.id
                            ? 'border-black bg-black text-white'
                            : 'border-zinc-200 text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t border-zinc-100">
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    addToCart(product, quantity, selectedVariant);
                    onClose();
                  }}
                  className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`p-3.5 rounded-xl border transition ${inWish ? 'border-red-500 bg-red-50 text-red-600' : 'border-zinc-200 text-zinc-600 hover:border-zinc-400'}`}
                >
                  <Heart className={`w-4 h-4 ${inWish ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                onClick={() => {
                  setSelectedProductId(product.id);
                  setCurrentView('product');
                  onClose();
                }}
                className="w-full text-center text-xs font-bold text-zinc-700 hover:text-black py-2 transition"
              >
                View Full Product Details & Specifications →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
