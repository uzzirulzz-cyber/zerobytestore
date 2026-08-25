import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Category, CartItem, Coupon, StoreSettings } from '../types';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextType {
  currentView: 'home' | 'collection' | 'product' | 'cart' | 'checkout' | 'account' | 'wishlist' | 'admin';
  setCurrentView: (view: 'home' | 'collection' | 'product' | 'cart' | 'checkout' | 'account' | 'wishlist' | 'admin') => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  currency: 'PKR' | 'USD';
  setCurrency: (c: 'PKR' | 'USD') => void;
  formatPrice: (amountInPKR: number) => string;
  
  products: Product[];
  categories: Category[];
  settings: StoreSettings | null;
  loading: boolean;
  
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, variant?: { id: string; name: string; priceAdjustment: number }) => void;
  updateCartQuantity: (productId: string, variantId: string | undefined, quantity: number) => void;
  removeFromCart: (productId: string, variantId?: string) => void;
  clearCart: () => void;
  
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  
  wishlist: Product[];
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  
  refreshData: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<'home' | 'collection' | 'product' | 'cart' | 'checkout' | 'account' | 'wishlist' | 'admin'>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currency, setCurrency] = useState<'PKR' | 'USD'>('PKR');
  
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('zerobyte_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('zerobyte_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const fetchStoreData = async () => {
    try {
      const [prodRes, catRes, setRes] = await Promise.all([
        fetch('/api/products').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/settings').then(r => r.json())
      ]);

      if (prodRes.success) setProducts(prodRes.data);
      if (catRes.success) setCategories(catRes.data);
      if (setRes.success) setSettings(setRes.data);
    } catch (err) {
      console.error('Failed to fetch store data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  useEffect(() => {
    localStorage.setItem('zerobyte_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('zerobyte_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const formatPrice = (amountInPKR: number) => {
    if (currency === 'USD') {
      const usd = amountInPKR / 280;
      return `$${usd.toFixed(2)}`;
    }
    return `PKR ${amountInPKR.toLocaleString()}`;
  };

  const addToCart = (product: Product, quantity = 1, variant?: { id: string; name: string; priceAdjustment: number }) => {
    setCart(prev => {
      const existingIdx = prev.findIndex(item => 
        item.product.id === product.id && item.selectedVariant?.id === variant?.id
      );
      if (existingIdx > -1) {
        const copy = [...prev];
        copy[existingIdx].quantity += quantity;
        return copy;
      }
      return [...prev, { product, quantity, selectedVariant: variant }];
    });
    showToast(`Added "${product.name}" to cart!`);
  };

  const updateCartQuantity = (productId: string, variantId: string | undefined, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.product.id === productId && item.selectedVariant?.id === variantId) {
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string, variantId?: string) => {
    setCart(prev => prev.filter(item => !(item.product.id === productId && item.selectedVariant?.id === variantId)));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const applyCoupon = async (code: string) => {
    try {
      const subtotal = cart.reduce((sum, item) => sum + (item.product.price + (item.selectedVariant?.priceAdjustment || 0)) * item.quantity, 0);
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal })
      });
      const data = await res.json();
      if (data.success) {
        setAppliedCoupon(data.data);
        showToast(`Coupon "${code}" applied successfully!`);
        return { success: true, message: 'Coupon applied' };
      } else {
        showToast(data.error?.message || 'Invalid coupon', 'error');
        return { success: false, message: data.error?.message || 'Invalid coupon' };
      }
    } catch {
      showToast('Failed to apply coupon', 'error');
      return { success: false, message: 'Network error' };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed', 'info');
  };

  const toggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) {
        showToast('Removed from wishlist', 'info');
        return prev.filter(p => p.id !== product.id);
      } else {
        showToast('Added to wishlist!');
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some(p => p.id === productId);
  };

  return (
    <StoreContext.Provider value={{
      currentView, setCurrentView,
      selectedProductId, setSelectedProductId,
      selectedCategory, setSelectedCategory,
      searchQuery, setSearchQuery,
      currency, setCurrency, formatPrice,
      products, categories, settings, loading,
      cart, addToCart, updateCartQuantity, removeFromCart, clearCart,
      appliedCoupon, applyCoupon, removeCoupon,
      wishlist, toggleWishlist, isInWishlist,
      toasts, showToast,
      refreshData: fetchStoreData
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
