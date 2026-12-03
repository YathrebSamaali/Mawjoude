// src/services/adminTransformers.js
import { formatDate, formatDateTime } from '../shared/utils/dateUtils';
import { formatPrice } from '../shared/utils/formatters';

export const adminTransformers = {
  // Transformateur pour les utilisateurs
  transformUser: (user) => ({
    id: user.id,
    name: user.name || `${user.firstName} ${user.lastName}`,
    email: user.email,
    phone: user.phone || '-',
    role: user.role || 'ROLE_USER',
    status: user.active ? 'Actif' : 'Inactif',
    orders: user.orders || 0,
    spent: user.spent || 'TND 0.00',
    joined: user.createdAt ? formatDate(user.createdAt, 'yyyy-MM-dd') : '-',
    rating: user.rating || 0,
  }),

  // Transformateur pour les commandes
  transformOrder: (order) => ({
    id: order.id || order._id,
    customer: order.customer?.name || order.customer || 'Client inconnu',
    email: order.customer?.email || order.email || '-',
    phone: order.customer?.phone || order.phone || '-',
    address: order.address || '-',
    total: formatPrice(order.total ?? 0),
    status: order.status || 'En attente',
    date: order.createdAt ? formatDate(order.createdAt, 'yyyy-MM-dd') : '-',
    items: order.items?.length || 0,
    payment: order.paymentMethod || 'Carte bancaire',
    paymentStatus: order.paymentStatus || 'En attente',
    tracking: order.trackingNumber || '-',
  }),

  // Transformateur pour les produits1. IMPORTS ET ORGANISATION
  
  transformProduct: (product) => ({
    id: product.id || product._id,
    name: product.name,
    description: product.description || '',
    price: formatPrice(product.price ?? 0),
    stock: product.stock || 0,
    category: product.category || 'Non catégorisé',
    status: product.active ? 'Actif' : 'Inactif',
    rating: product.rating || 0,
    sales: product.sales || 0,
    created: product.createdAt ? formatDate(product.createdAt, 'yyyy-MM-dd') : '-',
  }),

  // Transformateur pour l'inventaire
  transformInventory: (item) => ({
    id: item.id || item._id,
    product: item.product?.name || item.product || 'Produit inconnu',
    category: item.category || 'Non catégorisé',
    quantity: item.quantity || 0,
    minStock: item.minStock || 10,
    maxStock: item.maxStock || 50,
    status: item.quantity > item.minStock ? 'Suffisant' : 
             item.quantity === 0 ? 'Rupture' : 'Critique',
    location: item.location || 'Non défini',
    lastUpdated: item.updatedAt ? formatDate(item.updatedAt, 'yyyy-MM-dd') : '-',
    value: formatPrice(item.value ?? 0),
  }),

  // Transformateur pour les avis
  transformReview: (review) => ({
    id: review.id || review._id,
    product: review.product?.name || review.product || 'Produit inconnu',
    author: review.user?.name || review.author || 'Anonyme',
    rating: review.rating || 0,
    comment: review.comment || review.content || '',
    date: review.createdAt ? formatDate(review.createdAt, 'yyyy-MM-dd') : '-',
    status: review.approved ? 'Approuvé' : review.reported ? 'Signalé' : 'En attente',
    helpful: review.helpful || 0,
    avatar: review.user?.name?.charAt(0) || 'U',
  }),

  // Transformateur pour les tickets de support
  transformTicket: (ticket) => ({
    id: ticket.id || ticket._id,
    subject: ticket.subject,
    customer: ticket.customer?.name || ticket.customer || 'Client inconnu',
    email: ticket.customer?.email || ticket.email || '-',
    status: ticket.status || 'Ouvert',
    priority: ticket.priority || 'Moyenne',
    category: ticket.category || 'Général',
    date: ticket.createdAt ? formatDate(ticket.createdAt, 'yyyy-MM-dd') : '-',
    messages: ticket.messages?.length || 0,
    lastUpdate: ticket.updatedAt ? formatDate(ticket.updatedAt, 'yyyy-MM-dd HH:mm') : '-',
  }),

  // Transformateur pour les logs
  transformLog: (log) => ({
    id: log.id || log._id,
    type: log.type || 'system',
    level: log.level || 'info',
    message: log.message,
    user: log.user || 'Système',
    ip: log.ip || '127.0.0.1',
    timestamp: log.createdAt ? formatDateTime(log.createdAt, 'yyyy-MM-dd HH:mm:ss') : '-',
    details: log.details || log.metadata || '',
  }),

  // Transformateur pour les sauvegardes
  transformBackup: (backup) => ({
    id: backup.id || backup._id,
    name: backup.name || `Sauvegarde ${formatDate(backup.createdAt || new Date(), 'yyyy-MM-dd')}`,
    date: backup.createdAt ? formatDateTime(backup.createdAt, 'yyyy-MM-dd HH:mm:ss') : '-',
    size: backup.size ? `${(backup.size / 1024 / 1024).toFixed(2)} MB` : '0 MB',
    status: backup.success ? 'Succès' : 'Échec',
    type: backup.type || 'Complète',
  }),
};

export default adminTransformers;