import React, { useState } from 'react';
import { Shield, Truck, RefreshCw, Headphones, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const { showToast, settings } = useStore();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      showToast('Thank you for subscribing to Zerobyte Store!');
      setEmail('');
    } catch {
      showToast('Subscription failed', 'error');
    }
  };

  return (
    <footer className="bg-zinc-900 text-zinc-300 pt-16 pb-12 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Features row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-zinc-800">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-zinc-800 rounded-xl text-emerald-400">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">100% Authentic</h4>
              <p className="text-xs text-zinc-400 mt-1">Official Magcubic & Hongtop authorized distributor in Pakistan.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-zinc-800 rounded-xl text-emerald-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Fast Nationwide Delivery</h4>
              <p className="text-xs text-zinc-400 mt-1">Secure courier shipping across all cities in Pakistan.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-zinc-800 rounded-xl text-emerald-400">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Warranty & Support</h4>
              <p className="text-xs text-zinc-400 mt-1">Replacement warranty and expert technical support.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-zinc-800 rounded-xl text-emerald-400">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">WhatsApp Ordering</h4>
              <p className="text-xs text-zinc-400 mt-1">Order easily via WhatsApp: {settings?.whatsappNumber || '+92 300 1234567'}</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 py-12 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold text-sm">
                ZB
              </div>
              <span className="text-lg font-extrabold text-white tracking-tight">ZEROBYTE STORE</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Pakistan&apos;s premier online destination for high-performance smart projectors, portable battery cinema systems, and premium AV accessories.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-white text-sm uppercase tracking-wider mb-4">Quick Links</h5>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#shop" className="hover:text-white transition">All Projectors</a></li>
              <li><a href="#battery" className="hover:text-white transition">Battery Projectors</a></li>
              <li><a href="#accessories" className="hover:text-white transition">Projector Stands & Screens</a></li>
              <li><a href="#warranty" className="hover:text-white transition">Warranty Policy</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white text-sm uppercase tracking-wider mb-4">Customer Care</h5>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#track" className="hover:text-white transition">Track Your Order</a></li>
              <li><a href="#faq" className="hover:text-white transition">FAQs & Setup Guide</a></li>
              <li><a href="#returns" className="hover:text-white transition">Returns & Replacements</a></li>
              <li><a href="#contact" className="hover:text-white transition">Contact Us via WhatsApp</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white text-sm uppercase tracking-wider mb-4">Newsletter</h5>
            <p className="text-xs text-zinc-400 mb-4">Subscribe to get special offers, free giveaways, and projector tips.</p>
            <form onSubmit={handleSubscribe} className="flex items-center">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="bg-zinc-800 text-xs px-4 py-3 rounded-l-xl outline-none text-white w-full border border-zinc-700 focus:border-emerald-500"
                required
              />
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-3 rounded-r-xl transition flex items-center justify-center">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} Zerobyte Store Pakistan. All rights reserved.</p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <span>Cash on Delivery</span>
            <span>•</span>
            <span>Bank Transfer</span>
            <span>•</span>
            <span>Secure Checkout</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
