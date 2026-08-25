import React, { useState } from 'react';
import { ArrowRight, Star, ShoppingBag, Eye, Heart, ShieldCheck, Truck, RotateCcw, Headphones, Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { QuickViewModal } from '../components/QuickViewModal';

export const Home: React.FC = () => {
  const { 
    products, categories, 
    setCurrentView, setSelectedProductId, setSelectedCategory,
    formatPrice, addToCart, toggleWishlist, isInWishlist 
  } = useStore();

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const bestSellers = products.filter(p => p.isBestSeller || p.rating >= 4.8);
  const saleProducts = products.filter(p => p.isSale || (p.compareAtPrice && p.compareAtPrice > p.price));

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative hero-gradient text-white overflow-hidden py-24 lg:py-32">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3B82F6_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-start justify-center min-h-[480px]">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[#3B82F6] text-xs font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-[#3B82F6] animate-pulse" />
            Official Magcubic Distributor in Pakistan
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-3xl leading-[1.1]">
            Bring the Big Screen <span className="text-[#3B82F6]">Experience Home</span>
          </h1>

          <p className="mt-6 text-zinc-400 text-base sm:text-lg max-w-xl font-normal leading-relaxed">
            Discover ultra-clear smart projectors, portable battery cinema systems, and premium AV accessories with Cash on Delivery across Pakistan.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <button
              onClick={() => { setSelectedCategory(null); setCurrentView('collection'); }}
              className="bg-white hover:bg-blue-50 text-zinc-950 font-extrabold px-8 py-4 rounded-full text-xs transition shadow-xl flex items-center gap-3 group"
            >
              <span>Shop Projectors</span>
              <ArrowRight className="w-4 h-4 transition group-hover:translate-x-1" />
            </button>
            
            <button
              onClick={() => { setSelectedCategory('Battery Projectors'); setCurrentView('collection'); }}
              className="bg-zinc-900 hover:bg-zinc-800 text-white font-semibold px-8 py-4 rounded-full text-xs transition border border-zinc-700 flex items-center gap-2"
            >
              <Play className="w-4 h-4 text-[#3B82F6] fill-current" />
              <span>Battery Projectors</span>
            </button>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Collections</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight mt-1">Shop by Category</h2>
          </div>
          <button
            onClick={() => { setSelectedCategory(null); setCurrentView('collection'); }}
            className="text-xs font-bold text-zinc-900 hover:text-emerald-600 transition flex items-center gap-1"
          >
            View All Categories →
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map(cat => (
            <div
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.name); setCurrentView('collection'); }}
              className="group cursor-pointer relative bg-zinc-100 rounded-3xl overflow-hidden shadow-xs hover:shadow-xl transition aspect-[4/5] flex flex-col justify-end p-6 border border-zinc-200/60"
            >
              <img src={cat.image} alt={cat.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent" />
              
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">{cat.productCount} Products</span>
                <h3 className="text-lg font-extrabold text-white mt-1 group-hover:text-emerald-300 transition">{cat.name}</h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2 font-light">{cat.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Top Rated</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight mt-1">Customer Best Sellers</h2>
          </div>
          <button
            onClick={() => { setSelectedCategory(null); setCurrentView('collection'); }}
            className="text-xs font-bold text-zinc-900 hover:text-emerald-600 transition flex items-center gap-1"
          >
            View All Products →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map(product => {
            const inWish = isInWishlist(product.id);
            const discountPct = product.compareAtPrice ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100) : 0;
            return (
              <div key={product.id} className="group bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-xl transition flex flex-col justify-between">
                <div className="relative bg-zinc-100 aspect-square overflow-hidden cursor-pointer" onClick={() => { setSelectedProductId(product.id); setCurrentView('product'); }}>
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  {product.images[1] && (
                    <img src={product.images[1]} alt={product.name} className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition duration-500" />
                  )}

                  {discountPct > 0 && (
                    <span className="absolute top-4 left-4 bg-emerald-600 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {discountPct}% OFF
                    </span>
                  )}

                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleWishlist(product); }}
                      className={`p-2 rounded-full bg-white/90 shadow-md backdrop-blur-xs transition ${inWish ? 'text-red-500' : 'text-zinc-600 hover:text-red-500'}`}
                    >
                      <Heart className={`w-4 h-4 ${inWish ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setQuickViewProduct(product); }}
                      className="p-2 rounded-full bg-white/90 shadow-md backdrop-blur-xs text-zinc-600 hover:text-zinc-900 transition"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{product.brand}</span>
                    <h3 
                      onClick={() => { setSelectedProductId(product.id); setCurrentView('product'); }}
                      className="font-bold text-sm text-zinc-900 mt-1 cursor-pointer hover:text-emerald-600 transition line-clamp-1"
                    >
                      {product.name}
                    </h3>
                    
                    <div className="flex items-center gap-1.5 mt-2">
                      <div className="flex text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-current" />
                      </div>
                      <span className="text-xs font-bold text-zinc-800">{product.rating}</span>
                      <span className="text-[11px] text-zinc-400">({product.reviewCount})</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-between">
                    <div>
                      <span className="text-base font-extrabold text-emerald-600">{formatPrice(product.price)}</span>
                      {product.compareAtPrice && (
                        <span className="block text-[11px] text-zinc-400 line-through">{formatPrice(product.compareAtPrice)}</span>
                      )}
                    </div>
                    <button
                      onClick={() => addToCart(product, 1)}
                      className="bg-zinc-900 hover:bg-emerald-600 text-white p-2.5 rounded-xl transition shadow-md"
                      title="Add to Cart"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sale Promotional Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-zinc-900 to-zinc-950 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-xl z-10">
            <span className="bg-emerald-500 text-zinc-950 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">
              Limited Time Deals
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 tracking-tight">Magcubic HY300 PRO Special Discount</h2>
            <p className="mt-3 text-zinc-400 text-sm leading-relaxed">
              Experience stunning cinematic quality with auto keystone correction, WiFi 6, and 180-degree rotation. Order now with free delivery across Pakistan.
            </p>
            <button
              onClick={() => { setSelectedCategory('Home & Office Projectors'); setCurrentView('collection'); }}
              className="mt-8 bg-white hover:bg-zinc-100 text-zinc-950 font-bold px-8 py-3.5 rounded-xl text-xs transition shadow-lg"
            >
              Shop Sale Collection →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 z-10 w-full lg:w-auto">
            {saleProducts.slice(0, 2).map(prod => (
              <div key={prod.id} className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center w-44">
                <img src={prod.images[0]} alt={prod.name} className="w-full h-32 object-cover rounded-xl mb-3" />
                <h4 className="text-xs font-semibold truncate">{prod.name}</h4>
                <p className="text-xs font-bold text-emerald-400 mt-1">{formatPrice(prod.price)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
