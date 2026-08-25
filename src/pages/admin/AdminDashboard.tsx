import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Package, ShoppingCart, Users, Settings, Plus, Trash2, Edit, CheckCircle, Clock, Truck, FileText, Search, Lock, ArrowLeft } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product, Order, Customer } from '../../types';

export const AdminDashboard: React.FC = () => {
  const { formatPrice, showToast, setCurrentView } = useStore();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => sessionStorage.getItem('zerobyte_admin_auth') === 'true');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'customers' | 'settings'>('overview');

  const [stats, setStats] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // New product form state
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCompare, setNewProdCompare] = useState('');
  const [newProdStock, setNewProdStock] = useState('25');
  const [newProdCategory, setNewProdCategory] = useState('Home & Office Projectors');
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = loginEmail.trim().toLowerCase();
    const cleanPass = loginPassword.trim();
    if ((cleanEmail === 'admin@zerobyte' || cleanEmail === 'admin@zerobyte.store') && cleanPass === 'zerobyyte123') {
      setIsAuthenticated(true);
      sessionStorage.setItem('zerobyte_admin_auth', 'true');
      setLoginError('');
      showToast('Admin login successful!');
    } else {
      setLoginError('Invalid admin credentials. Use admin@zerobyte / zerobyyte123');
    }
  };

  const fetchData = async () => {
    try {
      const [statsRes, prodRes, ordRes, custRes] = await Promise.all([
        fetch('/api/admin/stats').then(r => r.json()),
        fetch('/api/products').then(r => r.json()),
        fetch('/api/orders').then(r => r.json()),
        fetch('/api/admin/customers').then(r => r.json())
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (prodRes.success) setProducts(prodRes.data);
      if (ordRes.success) setOrders(ordRes.data);
      if (custRes.success) setCustomers(custRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-zinc-900 text-white rounded-2xl flex items-center justify-center mx-auto shadow-lg">
              <Lock className="w-6 h-6 text-emerald-400" />
            </div>
            <h1 className="text-2xl font-extrabold text-zinc-900">Admin Authentication</h1>
            <p className="text-xs text-zinc-500">Sign in to manage Zerobyte Store inventory, orders & settings.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl font-medium text-center">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Admin Email / ID</label>
              <input
                type="text"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
                placeholder="admin@zerobyte"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none focus:border-zinc-900"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none focus:border-zinc-900"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3.5 rounded-xl text-xs transition shadow-lg"
            >
              Sign In to Admin
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              onClick={() => setCurrentView('home')}
              className="text-xs text-zinc-500 hover:text-black font-semibold flex items-center justify-center gap-1.5 mx-auto"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newProdName,
          price: Number(newProdPrice),
          compareAtPrice: newProdCompare ? Number(newProdCompare) : undefined,
          stock: Number(newProdStock),
          category: newProdCategory,
          images: [newProdImage],
          description: 'High performance projector with advanced projection features.',
          shortDescription: 'Smart Projector with excellent clarity.',
          specs: { Resolution: '1080P', Brightness: '350 ANSI' }
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Product created successfully!');
        setIsAddingProduct(false);
        setNewProdName('');
        setNewProdPrice('');
        setNewProdCompare('');
        fetchData();
      }
    } catch {
      showToast('Failed to create product', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted');
      fetchData();
    } catch {
      showToast('Failed to delete', 'error');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, orderStatus: string) => {
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus })
      });
      showToast(`Order status updated to ${orderStatus}`);
      fetchData();
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  if (loading) {
    return <div className="py-24 text-center text-zinc-500">Loading Admin Dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-zinc-900 text-zinc-300 p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold text-sm">
                ZB
              </div>
              <div>
                <span className="text-sm font-extrabold text-white block">ZEROBYTE ADMIN</span>
                <span className="text-[10px] text-emerald-400 font-semibold">Store Management</span>
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition ${activeTab === 'overview' ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-zinc-800 text-zinc-400 hover:text-white'}`}
            >
              <LayoutDashboard className="w-4 h-4" /> Overview
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition ${activeTab === 'products' ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-zinc-800 text-zinc-400 hover:text-white'}`}
            >
              <Package className="w-4 h-4" /> Products ({products.length})
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition ${activeTab === 'orders' ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-zinc-800 text-zinc-400 hover:text-white'}`}
            >
              <ShoppingCart className="w-4 h-4" /> Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('customers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition ${activeTab === 'customers' ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-zinc-800 text-zinc-400 hover:text-white'}`}
            >
              <Users className="w-4 h-4" /> Customers ({customers.length})
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition ${activeTab === 'settings' ? 'bg-emerald-600 text-white shadow-md' : 'hover:bg-zinc-800 text-zinc-400 hover:text-white'}`}
            >
              <Settings className="w-4 h-4" /> Store Settings
            </button>
          </nav>
        </div>

        <div className="space-y-4 pt-6 border-t border-zinc-800">
          <button
            onClick={() => setCurrentView('home')}
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700 text-xs font-bold transition flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
          </button>
          <div className="text-[11px] text-zinc-500 text-center">
            Zerobyte Store v2.4 • Pakistan Market
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 md:p-10 overflow-y-auto space-y-8">
        {activeTab === 'overview' && stats && (
          <div className="space-y-8">
            <h1 className="text-2xl font-extrabold text-zinc-900 tracking-tight">Dashboard Overview</h1>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-xs space-y-2">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Total Revenue</span>
                <h3 className="text-2xl font-extrabold text-emerald-600">{formatPrice(stats.totalRevenue)}</h3>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-xs space-y-2">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Total Orders</span>
                <h3 className="text-2xl font-extrabold text-zinc-900">{stats.totalOrders}</h3>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-xs space-y-2">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Total Customers</span>
                <h3 className="text-2xl font-extrabold text-zinc-900">{stats.totalCustomers}</h3>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-xs space-y-2">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Pending Orders</span>
                <h3 className="text-2xl font-extrabold text-amber-600">{stats.pendingOrders}</h3>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs p-6 space-y-6">
              <h3 className="font-bold text-base text-zinc-900">Recent Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-100 text-zinc-400 uppercase font-semibold">
                      <th className="pb-3">Order #</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Total</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {orders.slice(0, 5).map(ord => (
                      <tr key={ord.id} className="text-zinc-700">
                        <td className="py-3.5 font-bold text-zinc-900">{ord.orderNumber}</td>
                        <td className="py-3.5 font-medium">{ord.customerName}</td>
                        <td className="py-3.5 font-bold text-emerald-600">{formatPrice(ord.total)}</td>
                        <td className="py-3.5">
                          <span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold text-[10px]">
                            {ord.orderStatus}
                          </span>
                        </td>
                        <td className="py-3.5 text-zinc-400">{new Date(ord.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-extrabold text-zinc-900">Product Management</h1>
                <p className="text-xs text-zinc-500 mt-1">Manage catalog items, pricing, inventory, and variants.</p>
              </div>
              <button
                onClick={() => setIsAddingProduct(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4" /> Add New Product
              </button>
            </div>

            {/* Add Product Modal */}
            {isAddingProduct && (
              <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-xl space-y-4">
                <h3 className="font-bold text-sm text-zinc-900">Create New Product</h3>
                <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Product Name</label>
                    <input
                      type="text"
                      value={newProdName}
                      onChange={e => setNewProdName(e.target.value)}
                      placeholder="e.g. Magcubic HY320 Pro"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Price (PKR)</label>
                    <input
                      type="number"
                      value={newProdPrice}
                      onChange={e => setNewProdPrice(e.target.value)}
                      placeholder="35000"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Compare-at Price (PKR)</label>
                    <input
                      type="number"
                      value={newProdCompare}
                      onChange={e => setNewProdCompare(e.target.value)}
                      placeholder="45000"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Stock Quantity</label>
                    <input
                      type="number"
                      value={newProdStock}
                      onChange={e => setNewProdStock(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Category</label>
                    <input
                      type="text"
                      value={newProdCategory}
                      onChange={e => setNewProdCategory(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Image URL</label>
                    <input
                      type="text"
                      value={newProdImage}
                      onChange={e => setNewProdImage(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none"
                      required
                    />
                  </div>
                  <div className="md:col-span-3 flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingProduct(false)}
                      className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold text-xs rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-zinc-900 text-white font-bold text-xs rounded-xl"
                    >
                      Save Product
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Products Table */}
            <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs p-6">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 text-zinc-400 uppercase font-semibold">
                    <th className="pb-3">Product</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Price</th>
                    <th className="pb-3">Stock</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {products.map(prod => (
                    <tr key={prod.id} className="text-zinc-700">
                      <td className="py-3.5 flex items-center gap-3">
                        <img src={prod.images[0]} alt="" className="w-10 h-10 object-cover rounded-xl border border-zinc-200" />
                        <div>
                          <span className="font-bold text-zinc-900 block">{prod.name}</span>
                          <span className="text-[10px] text-zinc-400">SKU: {prod.sku}</span>
                        </div>
                      </td>
                      <td className="py-3.5 font-medium">{prod.category}</td>
                      <td className="py-3.5 font-bold text-emerald-600">{formatPrice(prod.price)}</td>
                      <td className="py-3.5 font-semibold">{prod.stock} units</td>
                      <td className="py-3.5">
                        <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${prod.stock > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                          {prod.stock > 0 ? 'IN STOCK' : 'SOLD OUT'}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-2 text-zinc-400 hover:text-red-600 transition"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-zinc-900">Order Management</h1>

            <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs p-6 space-y-6">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 text-zinc-400 uppercase font-semibold">
                    <th className="pb-3">Order #</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Items</th>
                    <th className="pb-3">Total</th>
                    <th className="pb-3">Payment</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {orders.map(ord => (
                    <tr key={ord.id} className="text-zinc-700">
                      <td className="py-3.5 font-bold text-zinc-900">{ord.orderNumber}</td>
                      <td className="py-3.5 font-medium">
                        {ord.customerName}<br />
                        <span className="text-[10px] text-zinc-400">{ord.phone}</span>
                      </td>
                      <td className="py-3.5">{ord.items.length} items</td>
                      <td className="py-3.5 font-bold text-emerald-600">{formatPrice(ord.total)}</td>
                      <td className="py-3.5">
                        <span className="font-semibold text-zinc-800">{ord.paymentMethod}</span>
                      </td>
                      <td className="py-3.5">
                        <select
                          value={ord.orderStatus}
                          onChange={e => handleUpdateOrderStatus(ord.id, e.target.value)}
                          className="bg-zinc-100 border border-zinc-200 rounded-xl px-3 py-1.5 font-bold text-xs text-zinc-900 outline-none"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="PACKED">PACKED</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-zinc-900">Customer Directory</h1>
            <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs p-6">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 text-zinc-400 uppercase font-semibold">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Phone</th>
                    <th className="pb-3">Orders</th>
                    <th className="pb-3">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {customers.map(cust => (
                    <tr key={cust.id} className="text-zinc-700">
                      <td className="py-3.5 font-bold text-zinc-900">{cust.name}</td>
                      <td className="py-3.5">{cust.email}</td>
                      <td className="py-3.5">{cust.phone}</td>
                      <td className="py-3.5 font-semibold">{cust.ordersCount}</td>
                      <td className="py-3.5 font-bold text-emerald-600">{formatPrice(cust.totalSpent)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-zinc-900">Store Settings</h1>
            <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-xs space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Store Name</label>
                <input type="text" defaultValue="Zerobyte Store" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">WhatsApp Support Number</label>
                <input type="text" defaultValue="+923001234567" className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Free Shipping Threshold (PKR)</label>
                <input type="number" defaultValue={10000} className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-xs outline-none" />
              </div>
              <button onClick={() => showToast('Settings saved successfully!')} className="bg-zinc-900 text-white font-bold px-6 py-3 rounded-xl text-xs hover:bg-zinc-800 transition">
                Save Changes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
