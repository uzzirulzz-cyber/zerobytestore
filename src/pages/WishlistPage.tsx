import React from 'react';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const WishlistPage: React.FC = () => {
  const { wishlist, toggleWishlist, addToCart, formatPrice, setCurrentView, setSelectedProductId } = useStore();

  if (wishlist.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
          <Heart className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900">Your Wishlist is Empty</h2>
        <p className="text-xs text-zinc-500">Save your favorite projectors and accessories to buy later.</p>
        <button
          onClick={() => setCurrentView('collection')}
          className="mt-4 px-6 py-2.5 bg-zinc-900 text-white text-xs font-semibold rounded-xl hover:bg-zinc-800 transition"
        >
          Explore Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900">My Wishlist</h1>
          <p className="text-xs text-zinc-500 mt-1">{wishlist.length} items saved</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlist.map(product => (
          <div key={product.id} className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs flex flex-col justify-between">
            <div 
              onClick={() => { setSelectedProductId(product.id); setCurrentView('product'); }}
              className="relative aspect-square bg-zinc-100 cursor-pointer overflow-hidden"
            >
              <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition duration-500" />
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
                <p className="text-base font-extrabold text-emerald-600 mt-2">{formatPrice(product.price)}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center gap-3">
                <button
                  onClick={() => addToCart(product, 1)}
                  className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </button>
                <button
                  onClick={() => toggleWishlist(product)}
                  className="p-2.5 rounded-xl border border-zinc-200 text-zinc-400 hover:text-red-600 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
