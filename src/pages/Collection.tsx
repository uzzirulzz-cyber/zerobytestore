import React, { useState, useEffect } from 'react';
import { Star, ShoppingBag, Eye, Heart, Filter, ChevronDown, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { QuickViewModal } from '../components/QuickViewModal';

export const Collection: React.FC = () => {
  const { 
    products, categories, 
    selectedCategory, setSelectedCategory,
    setSelectedProductId, setCurrentView,
    formatPrice, addToCart, toggleWishlist, isInWishlist 
  } = useStore();

  const [sortBy, setSortBy] = useState('featured');
  const [brandFilter, setBrandFilter] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [saleOnly, setSaleOnly] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Filter products
  let filtered = [...products];

  if (selectedCategory && selectedCategory !== 'all') {
    filtered = filtered.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase() || p.category.toLowerCase().replace(/\s+/g, '-') === selectedCategory.toLowerCase());
  }

  if (brandFilter !== 'all') {
    filtered = filtered.filter(p => p.brand.toLowerCase() === brandFilter.toLowerCase());
  }

  if (minPrice) {
    const min = Number(minPrice);
    filtered = filtered.filter(p => p.price >= min);
  }

  if (maxPrice) {
    const max = Number(maxPrice);
    filtered = filtered.filter(p => p.price <= max);
  }

  if (inStockOnly) {
    filtered = filtered.filter(p => p.stock > 0);
  }

  if (saleOnly) {
    filtered = filtered.filter(p => p.isSale || (p.compareAtPrice && p.compareAtPrice > p.price));
  }

  // Sort
  if (sortBy === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'newest') {
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  const brands = Array.from(new Set(products.map(p => p.brand)));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Breadcrumb / Title */}
      <div>
        <div className="text-xs font-semibold text-zinc-400 mb-2">
          <span className="cursor-pointer hover:text-zinc-700" onClick={() => { setSelectedCategory(null); setCurrentView('home'); }}>Home</span> / <span className="text-zinc-900 font-bold">Catalog</span> {selectedCategory && `/ ${selectedCategory}`}
        </div>
        <h1 className="text-3xl font-extrabold text-zinc-900 tracking-tight">
          {selectedCategory || 'All Products & Projectors'}
        </h1>
        <p className="text-xs text-zinc-500 mt-1">Showing {filtered.length} products available for instant nationwide delivery.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <div className="space-y-6 bg-white p-6 rounded-3xl border border-zinc-200/80 shadow-xs h-fit">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
            <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
              <Filter className="w-4 h-4 text-emerald-600" />
              <span>Filters</span>
            </h3>
            <button
              onClick={() => { setSelectedCategory(null); setBrandFilter('all'); setMinPrice(''); setMaxPrice(''); setInStockOnly(false); setSaleOnly(false); }}
              className="text-xs text-zinc-500 hover:text-black font-semibold underline"
            >
              Reset
            </button>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3">Categories</h4>
            <div className="space-y-1.5">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition ${!selectedCategory ? 'bg-zinc-900 text-white font-bold' : 'text-zinc-600 hover:bg-zinc-50'}`}
              >
                All Products ({products.length})
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition ${selectedCategory === cat.name ? 'bg-zinc-900 text-white font-bold' : 'text-zinc-600 hover:bg-zinc-50'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div className="pt-4 border-t border-zinc-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3">Brand</h4>
            <select
              value={brandFilter}
              onChange={e => setBrandFilter(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-medium outline-none text-zinc-800"
            >
              <option value="all">All Brands</option>
              {brands.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="pt-4 border-t border-zinc-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3">Price Range (PKR)</h4>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="pt-4 border-t border-zinc-100 space-y-3">
            <label className="flex items-center gap-2.5 text-xs font-medium text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={e => setInStockOnly(e.target.checked)}
                className="rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <span>In Stock Only</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs font-medium text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={saleOnly}
                onChange={e => setSaleOnly(e.target.checked)}
                className="rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <span>Sale / Special Discounts</span>
            </label>
          </div>
        </div>

        {/* Product Grid Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Sorting Bar */}
          <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Showing {filtered.length} items</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-700">Sort by:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="bg-zinc-100 border border-zinc-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none text-zinc-800"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-3xl border border-zinc-200 p-16 text-center space-y-4">
              <h3 className="font-bold text-zinc-900 text-base">No products found</h3>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">Try adjusting your filters or search criteria to find what you are looking for.</p>
              <button
                onClick={() => { setSelectedCategory(null); setBrandFilter('all'); setMinPrice(''); setMaxPrice(''); setInStockOnly(false); setSaleOnly(false); }}
                className="px-6 py-2.5 bg-zinc-900 text-white text-xs font-semibold rounded-xl hover:bg-zinc-800 transition"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(product => {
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
          )}
        </div>
      </div>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
