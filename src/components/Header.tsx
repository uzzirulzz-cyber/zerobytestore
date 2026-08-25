import React, { useState, useRef, useEffect } from 'react';
import { ShoppingBag, Heart, Search, Menu, X, ShieldCheck, Phone, User, Globe, ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Header: React.FC<{ onOpenCart: () => void }> = ({ onOpenCart }) => {
  const { 
    currentView, setCurrentView, 
    categories, products, 
    selectedCategory, setSelectedCategory, setSelectedProductId,
    cart, wishlist, currency, setCurrency,
    settings
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredSuggestions = searchKeyword.trim() ? products.filter(p => 
    p.name.toLowerCase().includes(searchKeyword.toLowerCase()) || 
    p.brand.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    p.category.toLowerCase().includes(searchKeyword.toLowerCase())
  ).slice(0, 5) : [];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSuggestionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-zinc-200 shadow-xs">
      {/* Announcement Bar */}
      <div className="bg-zinc-900 text-white text-xs py-2 px-4 text-center font-medium flex items-center justify-center gap-4">
        <span>{settings?.announcementBar || '🚚 Free Nationwide Shipping on Orders Over PKR 10,000'}</span>
        <div className="hidden md:flex items-center gap-2 text-zinc-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Official Warranty</span>
          <span>•</span>
          <Phone className="w-3.5 h-3.5 text-emerald-400" />
          <span>{settings?.whatsappNumber || '+92 300 1234567'}</span>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Mobile Hamburger */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-zinc-700 hover:text-black focus:outline-none"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* Logo */}
        <div 
          onClick={() => setCurrentView('home')}
          className="cursor-pointer flex items-center gap-2.5"
        >
          <div className="w-8 h-8 bg-[#09090B] rounded flex items-center justify-center">
            <div className="w-4 h-4 border-2 border-white rotate-45"></div>
          </div>
          <span className="text-xl font-extrabold tracking-tighter uppercase text-[#09090B]">Zerobyte<span className="text-[#3B82F6]">.</span></span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-700">
          <button 
            onClick={() => setCurrentView('home')} 
            className={`transition hover:text-black ${currentView === 'home' ? 'text-black font-semibold border-b-2 border-black pb-1' : ''}`}
          >
            Home
          </button>
          
          <button 
            onClick={() => { setSelectedCategory(null); setCurrentView('collection'); }} 
            className={`transition hover:text-black ${currentView === 'collection' && !selectedCategory ? 'text-black font-semibold border-b-2 border-black pb-1' : ''}`}
          >
            All Products
          </button>

          {/* Categories Dropdown */}
          <div 
            className="relative"
            onMouseEnter={() => setCatDropdownOpen(true)}
            onMouseLeave={() => setCatDropdownOpen(false)}
          >
            <button className="flex items-center gap-1 hover:text-black py-2">
              Categories <ChevronDown className="w-4 h-4" />
            </button>
            {catDropdownOpen && (
              <div className="absolute top-full left-0 w-64 bg-white border border-zinc-200 shadow-xl rounded-xl py-2 z-50">
                <button
                  onClick={() => { setSelectedCategory(null); setCurrentView('collection'); setCatDropdownOpen(false); }}
                  className="w-full text-left px-4 py-2.5 text-sm text-zinc-700 hover:bg-zinc-50 hover:text-black font-medium"
                >
                  View All Categories
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => { setSelectedCategory(cat.name); setCurrentView('collection'); setCatDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-black flex items-center justify-between"
                  >
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button 
            onClick={() => { setSelectedCategory('Battery Projectors'); setCurrentView('collection'); }}
            className="hover:text-black transition"
          >
            Battery Projectors
          </button>

          <button 
            onClick={() => { setSelectedCategory('Accessories'); setCurrentView('collection'); }}
            className="hover:text-black transition"
          >
            Accessories
          </button>
        </nav>

        {/* Search, Currency, Wishlist, Cart, Admin */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Search Bar */}
          <div className="relative hidden lg:block" ref={searchRef}>
            <div className="flex items-center bg-zinc-100 rounded-full px-4 py-2 border border-transparent focus-within:border-zinc-400 focus-within:bg-white w-64 transition">
              <Search className="w-4 h-4 text-zinc-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search HY300, 1080P, screen..."
                value={searchKeyword}
                onChange={e => {
                  setSearchKeyword(e.target.value);
                  setSuggestionsOpen(true);
                }}
                onFocus={() => setSuggestionsOpen(true)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && searchKeyword.trim()) {
                    setSuggestionsOpen(false);
                    setCurrentView('collection');
                  }
                }}
                className="bg-transparent text-sm outline-none w-full text-zinc-900 placeholder:text-zinc-400"
              />
            </div>

            {/* Autocomplete Suggestions */}
            {suggestionsOpen && filteredSuggestions.length > 0 && (
              <div className="absolute top-full mt-2 left-0 w-80 bg-white border border-zinc-200 shadow-2xl rounded-2xl overflow-hidden z-50">
                <div className="p-3 bg-zinc-50 border-b border-zinc-100 text-xs font-semibold text-zinc-500">
                  Matching Products
                </div>
                {filteredSuggestions.map(prod => (
                  <div
                    key={prod.id}
                    onClick={() => {
                      setSelectedProductId(prod.id);
                      setCurrentView('product');
                      setSuggestionsOpen(false);
                      setSearchKeyword('');
                    }}
                    className="flex items-center gap-3 p-3 hover:bg-zinc-50 cursor-pointer border-b border-zinc-100 last:border-none transition"
                  >
                    <img src={prod.images[0]} alt={prod.name} className="w-12 h-12 object-cover rounded-lg border border-zinc-200" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-zinc-900 truncate">{prod.name}</h4>
                      <p className="text-xs text-emerald-600 font-bold mt-0.5">PKR {prod.price.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Currency Selector */}
          <div className="flex items-center bg-zinc-100 rounded-lg p-1 text-xs font-semibold text-zinc-700">
            <button
              onClick={() => setCurrency('PKR')}
              className={`px-2 py-1 rounded-md transition ${currency === 'PKR' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'}`}
            >
              PKR
            </button>
            <button
              onClick={() => setCurrency('USD')}
              className={`px-2 py-1 rounded-md transition ${currency === 'USD' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'}`}
            >
              USD
            </button>
          </div>

          {/* Wishlist Icon */}
          <button 
            onClick={() => setCurrentView('wishlist')}
            className="relative p-2.5 rounded-full hover:bg-zinc-100 text-zinc-700 transition"
            title="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart Icon */}
          <button 
            onClick={onOpenCart}
            className="relative p-2.5 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 transition shadow-sm flex items-center justify-center"
            title="Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                {totalCartCount}
              </span>
            )}
          </button>

          {/* Admin Portal Button */}
          <button
            onClick={() => setCurrentView('admin')}
            className={`hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              currentView === 'admin' 
                ? 'bg-emerald-600 text-white shadow-md' 
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-zinc-200 px-6 py-6 space-y-4 animate-fadeIn">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search projectors, accessories..."
              value={searchKeyword}
              onChange={e => setSearchKeyword(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && searchKeyword.trim()) {
                  setMobileMenuOpen(false);
                  setCurrentView('collection');
                }
              }}
              className="w-full bg-zinc-100 pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none border border-zinc-200"
            />
          </div>

          <button 
            onClick={() => { setCurrentView('home'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-2 font-medium text-zinc-800 border-b border-zinc-100"
          >
            Home
          </button>
          <button 
            onClick={() => { setSelectedCategory(null); setCurrentView('collection'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-2 font-medium text-zinc-800 border-b border-zinc-100"
          >
            All Products
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.name); setCurrentView('collection'); setMobileMenuOpen(false); }}
              className="block w-full text-left py-2 text-sm text-zinc-600 border-b border-zinc-100 pl-4"
            >
              {cat.name}
            </button>
          ))}
          <button 
            onClick={() => { setCurrentView('admin'); setMobileMenuOpen(false); }}
            className="flex items-center gap-2 w-full py-3 font-bold text-emerald-600"
          >
            <User className="w-4 h-4" />
            <span>Admin Dashboard</span>
          </button>
        </div>
      )}
    </header>
  );
};
