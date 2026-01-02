// ===========================================
// APPLICATION CONSTANTS
// ===========================================

export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'Mac Mobile',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  description: 'Premium Mobile Accessories & Devices',
  currency: 'USD',
  currencySymbol: '$',
  locale: 'en-US',
} as const;

export const PAGINATION = {
  defaultPage: 1,
  defaultLimit: 12,
  maxLimit: 100,
} as const;

export const ORDER_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
};

export const PAYMENT_STATUS = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;

export const USER_ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
} as const;

export const COUPON_TYPES = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED: 'FIXED',
} as const;

export const AUDIT_ACTIONS = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  PASSWORD_CHANGE: 'PASSWORD_CHANGE',
  ROLE_CHANGE: 'ROLE_CHANGE',
  ORDER_STATUS_CHANGE: 'ORDER_STATUS_CHANGE',
  PAYMENT: 'PAYMENT',
  REFUND: 'REFUND',
} as const;

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'popular', label: 'Most Popular' },
] as const;

export const ROUTES = {
  // Public
  home: '/',
  products: '/products',
  product: (slug: string) => `/products/${slug}`,
  categories: '/categories',
  category: (slug: string) => `/categories/${slug}`,
  cart: '/cart',
  checkout: '/checkout',
  orderSuccess: '/order/success',
  search: '/search',
  
  // Auth
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  
  // User
  account: '/account',
  orders: '/account/orders',
  order: (id: string) => `/account/orders/${id}`,
  wishlist: '/account/wishlist',
  addresses: '/account/addresses',
  profile: '/account/profile',
  
  // Admin
  admin: '/admin',
  adminDashboard: '/admin/dashboard',
  adminProducts: '/admin/products',
  adminProductNew: '/admin/products/new',
  adminProductEdit: (id: string) => `/admin/products/${id}/edit`,
  adminCategories: '/admin/categories',
  adminOrders: '/admin/orders',
  adminOrderDetail: (id: string) => `/admin/orders/${id}`,
  adminUsers: '/admin/users',
  adminCoupons: '/admin/coupons',
  adminSettings: '/admin/settings',
  adminAnalytics: '/admin/analytics',
  adminAuditLogs: '/admin/audit-logs',
} as const;

export const API_ROUTES = {
  // Auth
  login: '/api/auth/login',
  register: '/api/auth/register',
  logout: '/api/auth/logout',
  refresh: '/api/auth/refresh',
  me: '/api/auth/me',
  forgotPassword: '/api/auth/forgot-password',
  resetPassword: '/api/auth/reset-password',
  
  // Products
  products: '/api/products',
  product: (id: string) => `/api/products/${id}`,
  productBySlug: (slug: string) => `/api/products/slug/${slug}`,
  
  // Categories
  categories: '/api/categories',
  category: (id: string) => `/api/categories/${id}`,
  
  // Orders
  orders: '/api/orders',
  order: (id: string) => `/api/orders/${id}`,
  
  // Payments
  createCheckout: '/api/payments/create-checkout',
  webhook: '/api/payments/webhook',
  
  // Reviews
  reviews: '/api/reviews',
  productReviews: (productId: string) => `/api/reviews/product/${productId}`,
  
  // Coupons
  coupons: '/api/coupons',
  validateCoupon: '/api/coupons/validate',
  
  // User
  profile: '/api/user/profile',
  addresses: '/api/user/addresses',
  wishlist: '/api/user/wishlist',
  
  // Admin
  adminStats: '/api/admin/stats',
  adminUsers: '/api/admin/users',
  adminAuditLogs: '/api/admin/audit-logs',
} as const;
