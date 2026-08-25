import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'data_store.json');

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category: string;
  price: number; // PKR
  compareAtPrice?: number; // PKR
  costPrice?: number;
  stock: number;
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED' | 'SALE' | 'SOLD_OUT' | 'PREORDER';
  description: string;
  shortDescription: string;
  images: string[];
  rating: number;
  reviewCount: number;
  isBestSeller?: boolean;
  isSale?: boolean;
  specs: { [key: string]: string };
  variants?: { id: string; name: string; priceAdjustment: number; stock: number }[];
  tags: string[];
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  shippingAddress: {
    address: string;
    city: string;
    province: string;
    postalCode: string;
    country: string;
  };
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    variant?: string;
    image: string;
  }[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  orderStatus: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'PACKED' | 'SHIPPED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED' | 'RETURNED';
  trackingNumber?: string;
  notes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING';
  value: number;
  minOrder: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  whatsappNumber: string;
  defaultCurrency: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  announcementBar: string;
}

export interface DatabaseSchema {
  products: Product[];
  categories: Category[];
  orders: Order[];
  reviews: Review[];
  coupons: Coupon[];
  customers: Customer[];
  settings: StoreSettings;
  subscribers: string[];
  auditLogs: { id: string; user: string; action: string; entity: string; timestamp: string }[];
}

const initialSeed: DatabaseSchema = {
  categories: [
    { id: 'cat-1', name: 'Battery Projectors', slug: 'battery-projectors', description: 'Portable projectors with built-in rechargeable batteries for outdoor cinema and travel.', image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80', productCount: 3 },
    { id: 'cat-2', name: 'Home & Office Projectors', slug: 'home-office-projectors', description: 'High brightness and crisp resolution projectors for home theater and presentations.', image: 'https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=800&q=80', productCount: 5 },
    { id: 'cat-3', name: 'Full HD 1080P', slug: 'full-hd-1080p', description: 'True 1080P native resolution for stunning clarity and vibrant colors.', image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=800&q=80', productCount: 4 },
    { id: 'cat-4', name: 'Accessories', slug: 'accessories', description: 'Mounting stands, projector screens, remotes, and HDMI cables.', image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', productCount: 4 }
  ],
  products: [
    {
      id: 'prod-1',
      name: 'Magcubic HY300 PRO Smart Projector',
      slug: 'magcubic-hy300-pro',
      sku: 'MG-HY300P',
      brand: 'Magcubic',
      category: 'Home & Office Projectors',
      price: 24500,
      compareAtPrice: 32000,
      costPrice: 18000,
      stock: 45,
      status: 'SALE',
      description: 'The Magcubic HY300 PRO features Android 11.0 OS, dual-band WiFi 6, BT 5.0, 180° flexible projection angle, and 720P native resolution with 1080P support. Perfect for bedroom ceiling projection and smart entertainment.',
      shortDescription: 'Smart Android 11 Projector with WiFi 6 & 180° Rotation',
      images: [
        'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=800&q=80'
      ],
      rating: 4.8,
      reviewCount: 128,
      isBestSeller: true,
      isSale: true,
      specs: {
        'Resolution': '1280 x 720P (Supports 1080P)',
        'Brightness': '260 ANSI Lumens',
        'Operating System': 'Android 11.0',
        'RAM / Storage': '1GB + 8GB',
        'WiFi': 'WiFi 6 Dual Band',
        'Bluetooth': '5.0',
        'Projection Size': '40 - 130 inches',
        'Keystone Correction': 'Auto Keystone & 4-Point'
      },
      variants: [
        { id: 'v1', name: 'Standard Black', priceAdjustment: 0, stock: 25 },
        { id: 'v2', name: 'Limited White Edition', priceAdjustment: 1000, stock: 20 }
      ],
      tags: ['Projector', 'Smart', 'Android', 'Best Seller'],
      createdAt: new Date().toISOString()
    },
    {
      id: 'prod-2',
      name: 'Magcubic HY320 PRO 1080P Native Projector',
      slug: 'magcubic-hy320-pro',
      sku: 'MG-HY320P',
      brand: 'Magcubic',
      category: 'Full HD 1080P',
      price: 38900,
      compareAtPrice: 48000,
      costPrice: 28000,
      stock: 18,
      status: 'ACTIVE',
      description: 'Step up to true Native 1080P resolution with 390 ANSI lumens brightness. The HY320 PRO delivers razor-sharp details, deeper contrast, and immersive sound for home cinema enthusiasts.',
      shortDescription: 'True Native 1080P 390 ANSI Lumens Smart Projector',
      images: [
        'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80'
      ],
      rating: 4.9,
      reviewCount: 94,
      isBestSeller: true,
      isSale: false,
      specs: {
        'Resolution': '1920 x 1080P Native',
        'Brightness': '390 ANSI Lumens',
        'Operating System': 'Android 11.0',
        'RAM / Storage': '2GB + 16GB',
        'WiFi': 'WiFi 6',
        'Bluetooth': '5.2',
        'Projection Size': '50 - 150 inches',
        'Focus': 'Electronic Remote Focus'
      },
      tags: ['1080P', 'Native Full HD', 'Home Cinema'],
      createdAt: new Date().toISOString()
    },
    {
      id: 'prod-3',
      name: 'HY7 Built-in Battery Portable Projector',
      slug: 'hy7-built-in-battery-projector',
      sku: 'MG-HY7B',
      brand: 'Magcubic',
      category: 'Battery Projectors',
      price: 45000,
      compareAtPrice: 55000,
      costPrice: 34000,
      stock: 12,
      status: 'ACTIVE',
      description: 'Enjoy movies anywhere without a wall plug! The HY7 comes with a massive built-in rechargeable battery supporting up to 3 hours of wireless movie playback.',
      shortDescription: 'Portable Outdoor Projector with 3-Hour Built-in Battery',
      images: [
        'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80'
      ],
      rating: 4.7,
      reviewCount: 42,
      isBestSeller: false,
      isSale: true,
      specs: {
        'Resolution': '1280 x 720P',
        'Battery Capacity': '8000 mAh (3 Hours Playback)',
        'Brightness': '300 ANSI Lumens',
        'Operating System': 'Android 11.0',
        'Connectivity': 'HDMI, USB, AUX, WiFi, BT'
      },
      tags: ['Battery', 'Portable', 'Outdoor'],
      createdAt: new Date().toISOString()
    },
    {
      id: 'prod-4',
      name: 'HCS350MAX 4K Supported Smart Projector',
      slug: 'hcs350max-4k-projector',
      sku: 'HCS-350M',
      brand: 'Hongtop',
      category: 'Home & Office Projectors',
      price: 52000,
      compareAtPrice: 65000,
      costPrice: 40000,
      stock: 8,
      status: 'ACTIVE',
      description: 'Flagship office and gaming projector with 4K decoding, 500 ANSI brightness, ultra-low input lag, and quad-core processor.',
      shortDescription: 'Flagship 500 ANSI Lumens 4K Decoding Projector',
      images: [
        'https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=800&q=80'
      ],
      rating: 4.9,
      reviewCount: 31,
      isBestSeller: true,
      isSale: false,
      specs: {
        'Resolution': '1080P Native (4K Support)',
        'Brightness': '500 ANSI Lumens',
        'OS': 'Android 12.0',
        'RAM/ROM': '2GB + 32GB',
        'Audio': 'Hi-Fi Dual Speakers'
      },
      tags: ['4K', 'Flagship', 'Office'],
      createdAt: new Date().toISOString()
    },
    {
      id: 'prod-5',
      name: 'Adjustable Floor Projector Stand',
      slug: 'adjustable-floor-projector-stand',
      sku: 'ACC-STAND-1',
      brand: 'Zerobyte',
      category: 'Accessories',
      price: 4500,
      compareAtPrice: 6000,
      costPrice: 2500,
      stock: 60,
      status: 'ACTIVE',
      description: 'Sturdy carbon steel floor stand with 360-degree rotation and adjustable height from 60cm to 120cm. Compatible with all mini projectors.',
      shortDescription: '360° Rotating Heavy Duty Projector Stand',
      images: [
        'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80'
      ],
      rating: 4.8,
      reviewCount: 76,
      isBestSeller: true,
      isSale: false,
      specs: {
        'Material': 'Carbon Steel & Aluminum',
        'Height Range': '60cm - 120cm',
        'Screw Thread': 'Standard 1/4 inch',
        'Max Load': '5 KG'
      },
      tags: ['Stand', 'Accessory', 'Mount'],
      createdAt: new Date().toISOString()
    },
    {
      id: 'prod-6',
      name: '100 Inch Portable Anti-Light Projector Screen',
      slug: '100-inch-projector-screen',
      sku: 'ACC-SCR-100',
      brand: 'Zerobyte',
      category: 'Accessories',
      price: 6500,
      compareAtPrice: 8500,
      costPrice: 3800,
      stock: 35,
      status: 'ACTIVE',
      description: 'Ambient light rejecting foldable screen that enhances contrast and color vibrancy even with lights on in the room.',
      shortDescription: '100" Foldable Anti-Light Ambient Screen',
      images: [
        'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=800&q=80'
      ],
      rating: 4.6,
      reviewCount: 54,
      isBestSeller: false,
      isSale: true,
      specs: {
        'Size': '100 Diagonal (16:9)',
        'Material': 'High-gain composite PVC',
        'Gain': '1.2'
      },
      tags: ['Screen', 'Accessories'],
      createdAt: new Date().toISOString()
    }
  ],
  orders: [
    {
      id: 'ord-101',
      orderNumber: 'ZB-89214',
      customerName: 'Usman Ali',
      email: 'usman@example.com',
      phone: '+92 300 1234567',
      shippingAddress: {
        address: 'House 42, Street 12, Sector F-8/3',
        city: 'Islamabad',
        province: 'Islamabad Capital Territory',
        postalCode: '44000',
        country: 'Pakistan'
      },
      items: [
        { productId: 'prod-1', name: 'Magcubic HY300 PRO Smart Projector', price: 24500, quantity: 1, image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80' },
        { productId: 'prod-5', name: 'Adjustable Floor Projector Stand', price: 4500, quantity: 1, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80' }
      ],
      subtotal: 29000,
      discount: 0,
      shippingFee: 0,
      total: 29000,
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'PENDING',
      orderStatus: 'PROCESSING',
      trackingNumber: 'TRK-PK-98231',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ],
  reviews: [
    {
      id: 'rev-1',
      productId: 'prod-1',
      author: 'Hamza Khan',
      rating: 5,
      title: 'Amazing clarity and very easy setup!',
      comment: 'Got this projector for my bedroom. The 180 degree rotation makes it so easy to project straight onto the ceiling. Netflix and YouTube run smoothly.',
      verified: true,
      status: 'APPROVED',
      createdAt: new Date().toISOString()
    },
    {
      id: 'rev-2',
      productId: 'prod-1',
      author: 'Bilal Ahmed',
      rating: 4,
      title: 'Good value for money',
      comment: 'Very bright in dark rooms. Speaker is decent, paired it with a bluetooth speaker for cinematic experience.',
      verified: true,
      status: 'APPROVED',
      createdAt: new Date().toISOString()
    }
  ],
  coupons: [
    { id: 'c1', code: 'ZEROBYTE10', type: 'PERCENTAGE', value: 10, minOrder: 5000, usageLimit: 100, usedCount: 14, expiresAt: '2026-12-31', active: true },
    { id: 'c2', code: 'FREESHIP', type: 'FREE_SHIPPING', value: 0, minOrder: 3000, usageLimit: 500, usedCount: 88, expiresAt: '2026-12-31', active: true }
  ],
  customers: [
    { id: 'cust-1', name: 'Usman Ali', email: 'usman@example.com', phone: '+92 300 1234567', ordersCount: 1, totalSpent: 29000, createdAt: new Date().toISOString() },
    { id: 'cust-2', name: 'Ayesha Malik', email: 'ayesha@example.com', phone: '+92 321 9876543', ordersCount: 2, totalSpent: 78000, createdAt: new Date().toISOString() }
  ],
  settings: {
    storeName: 'Zerobyte Store',
    whatsappNumber: '+923001234567',
    defaultCurrency: 'PKR',
    freeShippingThreshold: 10000,
    standardShippingFee: 300,
    announcementBar: '🚚 Free Nationwide Shipping on Orders Over PKR 10,000 | Official Warranty Included'
  },
  subscribers: ['test@zerobyte.store'],
  auditLogs: [
    { id: 'log-1', user: 'SuperAdmin', action: 'Initialized store database', entity: 'System', timestamp: new Date().toISOString() }
  ]
};

export function getDb(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading db file:', e);
  }
  // If not exists, write seed
  saveDb(initialSeed);
  return initialSeed;
}

export function saveDb(data: DatabaseSchema): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing db file:', e);
  }
}
