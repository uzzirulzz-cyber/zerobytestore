import React, { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { ToastContainer } from './components/Toast';

import { Home } from './pages/Home';
import { Collection } from './pages/Collection';
import { ProductDetail } from './pages/ProductDetail';
import { CheckoutPage } from './pages/CheckoutPage';
import { WishlistPage } from './pages/WishlistPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';

const MainContent: React.FC = () => {
  const { currentView } = useStore();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 font-sans selection:bg-emerald-500 selection:text-white">
      {currentView !== 'admin' && <Header onOpenCart={() => setCartOpen(true)} />}

      <main className="flex-1">
        {currentView === 'home' && <Home />}
        {currentView === 'collection' && <Collection />}
        {currentView === 'product' && <ProductDetail />}
        {currentView === 'checkout' && <CheckoutPage />}
        {currentView === 'wishlist' && <WishlistPage />}
        {currentView === 'admin' && <AdminDashboard />}
      </main>

      {currentView !== 'admin' && <Footer />}

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <WhatsAppButton />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MainContent />
    </StoreProvider>
  );
}
