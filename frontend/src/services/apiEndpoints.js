// src/services/adminEndpoints.js
export const adminEndpoints = {
  // Dashboard
  DASHBOARD_STATS: '/admin/stats',
  
  // Users
  USERS: '/admin/users',
  USER: (id) => `/admin/users/${id}`,
  USER_CREATE: '/admin/users',
  USER_UPDATE: (id) => `/admin/users/${id}`,
  USER_DELETE: (id) => `/admin/users/${id}`,
  
  // Orders
  ORDERS: '/admin/orders',
  ORDER: (id) => `/admin/orders/${id}`,
  ORDER_CREATE: '/admin/orders',
  ORDER_UPDATE: (id) => `/admin/orders/${id}`,
  ORDER_DELETE: (id) => `/admin/orders/${id}`,
  
  // Products
  PRODUCTS: '/admin/products',
  PRODUCT: (id) => `/admin/products/${id}`,
  PRODUCT_CREATE: '/admin/products',
  PRODUCT_UPDATE: (id) => `/admin/products/${id}`,
  PRODUCT_DELETE: (id) => `/admin/products/${id}`,
  
  // Inventory
  INVENTORY: '/admin/inventory',
  INVENTORY_STATS: '/admin/inventory/stats',
  INVENTORY_UPDATE: (id) => `/admin/inventory/${id}`,
  
  // Customers
  CUSTOMERS: '/admin/customers',
  CUSTOMER: (id) => `/admin/customers/${id}`,
  
  // Reviews
  REVIEWS: '/admin/reviews',
  REVIEW: (id) => `/admin/reviews/${id}`,
  REVIEW_MODERATE: (id) => `/admin/reviews/${id}/moderate`,
  
  // Settings
  SETTINGS: '/admin/settings',
  SETTINGS_UPDATE: '/admin/settings',
  
  // Support
  TICKETS: '/admin/support/tickets',
  TICKET: (id) => `/admin/support/tickets/${id}`,
  TICKET_CREATE: '/admin/support/tickets',
  TICKET_UPDATE: (id) => `/admin/support/tickets/${id}`,
  
  // Notifications
  NOTIFICATIONS: '/admin/notifications',
  NOTIFICATION_READ: (id) => `/admin/notifications/${id}/read`,
  NOTIFICATIONS_READ_ALL: '/admin/notifications/read-all',

  // Coupons (Admin)
  COUPONS: '/admin/coupons',
  COUPON: (id) => `/admin/coupons/${id}`,
  COUPON_CREATE: '/admin/coupons',
  COUPON_UPDATE: (id) => `/admin/coupons/${id}`,
  COUPON_DELETE: (id) => `/admin/coupons/${id}`,
  COUPON_ACTIVATE: (id) => `/admin/coupons/${id}/activate`,
  COUPON_DEACTIVATE: (id) => `/admin/coupons/${id}/deactivate`,
  COUPONS_ACTIVE: '/admin/coupons/active',
  COUPONS_COUNT_ACTIVE: '/admin/coupons/count/active',
  
  // Logs
  LOGS: '/admin/logs',
  
  // Backup
  BACKUPS: '/admin/backups',
  BACKUP: (id) => `/admin/backups/${id}`,
  BACKUP_CREATE: '/admin/backups',
  BACKUP_RESTORE: (id) => `/admin/backups/${id}/restore`,
};

export default adminEndpoints;