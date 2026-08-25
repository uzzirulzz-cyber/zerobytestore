import { Router, Request, Response } from 'express';
import { getDb, saveDb, Product, Order, Review, Coupon } from './db';

const router = Router();

// GET all products with filtering & sorting
router.get('/products', (req: Request, res: Response) => {
  const db = getDb();
  let products = [...db.products];

  const { search, category, brand, minPrice, maxPrice, sort, inStock, sale } = req.query;

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    products = products.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }

  if (category && typeof category === 'string' && category !== 'all') {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase() || p.category.toLowerCase().replace(/\s+/g, '-') === category.toLowerCase());
  }

  if (brand && typeof brand === 'string') {
    products = products.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
  }

  if (minPrice) {
    const min = Number(minPrice);
    products = products.filter(p => p.price >= min);
  }

  if (maxPrice) {
    const max = Number(maxPrice);
    products = products.filter(p => p.price <= max);
  }

  if (inStock === 'true') {
    products = products.filter(p => p.stock > 0);
  }

  if (sale === 'true') {
    products = products.filter(p => p.isSale || (p.compareAtPrice && p.compareAtPrice > p.price));
  }

  // Sorting
  if (sort === 'price-low') {
    products.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-high') {
    products.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    products.sort((a, b) => b.rating - a.rating);
  } else if (sort === 'newest') {
    products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else if (sort === 'discount') {
    products.sort((a, b) => {
      const discA = a.compareAtPrice ? ((a.compareAtPrice - a.price) / a.compareAtPrice) : 0;
      const discB = b.compareAtPrice ? ((b.compareAtPrice - b.price) / b.compareAtPrice) : 0;
      return discB - discA;
    });
  }

  res.json({ success: true, data: products });
});

// GET product by slug or id
router.get('/products/:slugOrId', (req: Request, res: Response) => {
  const db = getDb();
  const { slugOrId } = req.params;
  const product = db.products.find(p => p.slug === slugOrId || p.id === slugOrId);

  if (!product) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } });
  }

  // Get product reviews
  const reviews = db.reviews.filter(r => r.productId === product.id && r.status === 'APPROVED');
  // Get related products
  const related = db.products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  res.json({ success: true, data: { ...product, reviews, related } });
});

// GET categories
router.get('/categories', (req: Request, res: Response) => {
  const db = getDb();
  res.json({ success: true, data: db.categories });
});

// GET store settings
router.get('/settings', (req: Request, res: Response) => {
  const db = getDb();
  res.json({ success: true, data: db.settings });
});

// POST validate coupon
router.post('/coupons/validate', (req: Request, res: Response) => {
  const { code, subtotal } = req.body;
  const db = getDb();
  const coupon = db.coupons.find(c => c.code.toUpperCase() === (code || '').toUpperCase() && c.active);

  if (!coupon) {
    return res.status(400).json({ success: false, error: { code: 'INVALID_COUPON', message: 'Coupon code is invalid or expired' } });
  }

  if (subtotal < coupon.minOrder) {
    return res.status(400).json({ success: false, error: { code: 'MIN_ORDER', message: `Minimum order amount for this coupon is PKR ${coupon.minOrder.toLocaleString()}` } });
  }

  res.json({ success: true, data: coupon });
});

// POST place order
router.post('/orders', (req: Request, res: Response) => {
  const db = getDb();
  const orderData = req.body;

  const orderNumber = 'ZB-' + Math.floor(10000 + Math.random() * 90000);
  const newOrder: Order = {
    id: 'ord-' + Date.now(),
    orderNumber,
    customerName: orderData.customerName,
    email: orderData.email,
    phone: orderData.phone,
    shippingAddress: orderData.shippingAddress,
    items: orderData.items,
    subtotal: orderData.subtotal,
    discount: orderData.discount || 0,
    shippingFee: orderData.shippingFee || 0,
    total: orderData.total,
    paymentMethod: orderData.paymentMethod || 'Cash on Delivery',
    paymentStatus: orderData.paymentMethod === 'Cash on Delivery' ? 'PENDING' : 'PAID',
    orderStatus: 'PENDING',
    trackingNumber: 'TRK-PK-' + Math.floor(100000 + Math.random() * 900000),
    notes: orderData.notes || '',
    createdAt: new Date().toISOString()
  };

  // Reduce inventory stock
  for (const item of newOrder.items) {
    const prod = db.products.find(p => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
      if (prod.stock === 0) {
        prod.status = 'SOLD_OUT';
      }
    }
  }

  // Update customer record
  let customer = db.customers.find(c => c.email.toLowerCase() === orderData.email.toLowerCase());
  if (customer) {
    customer.ordersCount += 1;
    customer.totalSpent += newOrder.total;
  } else {
    db.customers.push({
      id: 'cust-' + Date.now(),
      name: orderData.customerName,
      email: orderData.email,
      phone: orderData.phone,
      ordersCount: 1,
      totalSpent: newOrder.total,
      createdAt: new Date().toISOString()
    });
  }

  db.orders.unshift(newOrder);

  // Add audit log
  db.auditLogs.unshift({
    id: 'log-' + Date.now(),
    user: orderData.customerName,
    action: `Placed order ${orderNumber}`,
    entity: 'Order',
    timestamp: new Date().toISOString()
  });

  saveDb(db);

  res.json({ success: true, data: newOrder });
});

// GET orders (admin or customer lookup)
router.get('/orders', (req: Request, res: Response) => {
  const db = getDb();
  const { email } = req.query;
  let orders = db.orders;
  if (email && typeof email === 'string') {
    orders = orders.filter(o => o.email.toLowerCase() === email.toLowerCase());
  }
  res.json({ success: true, data: orders });
});

// GET single order by number or id
router.get('/orders/:idOrNumber', (req: Request, res: Response) => {
  const db = getDb();
  const { idOrNumber } = req.params;
  const order = db.orders.find(o => o.id === idOrNumber || o.orderNumber === idOrNumber);
  if (!order) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Order not found' } });
  }
  res.json({ success: true, data: order });
});

// PUT update order status (admin)
router.put('/orders/:id/status', (req: Request, res: Response) => {
  const db = getDb();
  const { id } = req.params;
  const { orderStatus, paymentStatus } = req.body;
  const order = db.orders.find(o => o.id === id);
  if (!order) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Order not found' } });
  }
  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;

  db.auditLogs.unshift({
    id: 'log-' + Date.now(),
    user: 'Admin',
    action: `Updated order ${order.orderNumber} status to ${orderStatus || order.orderStatus}`,
    entity: 'Order',
    timestamp: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, data: order });
});

// POST submit review
router.post('/reviews', (req: Request, res: Response) => {
  const db = getDb();
  const { productId, author, rating, title, comment } = req.body;
  const newReview: Review = {
    id: 'rev-' + Date.now(),
    productId,
    author: author || 'Anonymous Customer',
    rating: Number(rating) || 5,
    title,
    comment,
    verified: true,
    status: 'APPROVED',
    createdAt: new Date().toISOString()
  };

  db.reviews.push(newReview);

  // Recalculate product rating
  const prodReviews = db.reviews.filter(r => r.productId === productId && r.status === 'APPROVED');
  const prod = db.products.find(p => p.id === productId);
  if (prod && prodReviews.length > 0) {
    const avg = prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
    prod.rating = Number(avg.toFixed(1));
    prod.reviewCount = prodReviews.length;
  }

  saveDb(db);
  res.json({ success: true, data: newReview });
});

// GET admin statistics
router.get('/admin/stats', (req: Request, res: Response) => {
  const db = getDb();
  const totalRevenue = db.orders.reduce((sum, o) => o.orderStatus !== 'CANCELLED' ? sum + o.total : sum, 0);
  const totalOrders = db.orders.length;
  const totalCustomers = db.customers.length;
  const totalProducts = db.products.length;
  const lowStockProducts = db.products.filter(p => p.stock < 10).length;
  const pendingOrders = db.orders.filter(o => o.orderStatus === 'PENDING' || o.orderStatus === 'PROCESSING').length;

  res.json({
    success: true,
    data: {
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      lowStockProducts,
      pendingOrders,
      conversionRate: '3.4%',
      averageOrderValue: totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0,
      recentOrders: db.orders.slice(0, 5),
      auditLogs: db.auditLogs.slice(0, 10),
      couponsCount: db.coupons.length
    }
  });
});

// POST add product (Admin)
router.post('/products', (req: Request, res: Response) => {
  const db = getDb();
  const body = req.body;
  const newProduct: Product = {
    id: 'prod-' + Date.now(),
    name: body.name,
    slug: body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    sku: body.sku || 'SKU-' + Math.floor(1000 + Math.random() * 9000),
    brand: body.brand || 'Zerobyte',
    category: body.category || 'Home & Office Projectors',
    price: Number(body.price) || 0,
    compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : undefined,
    costPrice: body.costPrice ? Number(body.costPrice) : undefined,
    stock: Number(body.stock) || 10,
    status: body.status || 'ACTIVE',
    description: body.description || '',
    shortDescription: body.shortDescription || '',
    images: body.images || ['https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80'],
    rating: 5.0,
    reviewCount: 0,
    isBestSeller: Boolean(body.isBestSeller),
    isSale: Boolean(body.isSale),
    specs: body.specs || {},
    variants: body.variants || [],
    tags: body.tags || ['Projector'],
    createdAt: new Date().toISOString()
  };

  db.products.unshift(newProduct);
  db.auditLogs.unshift({
    id: 'log-' + Date.now(),
    user: 'Admin',
    action: `Created product ${newProduct.name}`,
    entity: 'Product',
    timestamp: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, data: newProduct });
});

// PUT update product (Admin)
router.put('/products/:id', (req: Request, res: Response) => {
  const db = getDb();
  const { id } = req.params;
  const idx = db.products.findIndex(p => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } });
  }

  const updated = { ...db.products[idx], ...req.body };
  db.products[idx] = updated;

  db.auditLogs.unshift({
    id: 'log-' + Date.now(),
    user: 'Admin',
    action: `Updated product ${updated.name}`,
    entity: 'Product',
    timestamp: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, data: updated });
});

// DELETE product (Admin)
router.delete('/products/:id', (req: Request, res: Response) => {
  const db = getDb();
  const { id } = req.params;
  const prod = db.products.find(p => p.id === id);
  db.products = db.products.filter(p => p.id !== id);

  if (prod) {
    db.auditLogs.unshift({
      id: 'log-' + Date.now(),
      user: 'Admin',
      action: `Deleted product ${prod.name}`,
      entity: 'Product',
      timestamp: new Date().toISOString()
    });
  }

  saveDb(db);
  res.json({ success: true, message: 'Product deleted successfully' });
});

// POST newsletter subscription
router.post('/newsletter', (req: Request, res: Response) => {
  const db = getDb();
  const { email } = req.body;
  if (email && !db.subscribers.includes(email)) {
    db.subscribers.push(email);
    saveDb(db);
  }
  res.json({ success: true, message: 'Subscribed successfully' });
});

// GET customers list
router.get('/admin/customers', (req: Request, res: Response) => {
  const db = getDb();
  res.json({ success: true, data: db.customers });
});

// GET audit logs
router.get('/admin/audit-logs', (req: Request, res: Response) => {
  const db = getDb();
  res.json({ success: true, data: db.auditLogs });
});

export default router;
