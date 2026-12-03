// src/admin/validation/adminSchemas.js
import { z } from 'zod';

// ============================================
// SCHÉMAS DE VALIDATION GÉNÉRAUX
// ============================================

const emailSchema = z.string().email('Email invalide');
const phoneSchema = z.string().regex(/^[0-9+\s-]{8,20}$/, 'Numéro de téléphone invalide');
const urlSchema = z.string().url('URL invalide');

// ============================================
// SCHÉMAS DE VALIDATION PAR ENTITÉ
// ============================================

// ===== PRODUIT =====
export const productSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(100, 'Le nom ne peut pas dépasser 100 caractères'),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères').max(1000, 'La description ne peut pas dépasser 1000 caractères'),
  price: z.number().min(0, 'Le prix doit être positif').max(999999, 'Le prix ne peut pas dépasser 999999'),
  stock: z.number().int().min(0, 'Le stock doit être un entier positif').max(100000, 'Le stock ne peut pas dépasser 100000'),
  categoryId: z.number().int().positive('La catégorie doit être un entier positif'),
  subcategoryId: z.number().int().positive().optional(),
  imageUrl: urlSchema.optional().or(z.literal('')),
  active: z.boolean().default(true),
});

// ===== CATÉGORIE =====
export const categorySchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(50, 'Le nom ne peut pas dépasser 50 caractères'),
  description: z.string().max(200, 'La description ne peut pas dépasser 200 caractères').optional(),
  parentId: z.number().int().positive().optional(),
  imageUrl: urlSchema.optional().or(z.literal('')),
  active: z.boolean().default(true),
});

// ===== CLIENT =====
export const customerSchema = z.object({
  firstName: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères').max(50, 'Le prénom ne peut pas dépasser 50 caractères'),
  lastName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(50, 'Le nom ne peut pas dépasser 50 caractères'),
  email: emailSchema,
  phone: phoneSchema.optional().or(z.literal('')),
  address: z.object({
    street: z.string().min(5, 'L\'adresse doit contenir au moins 5 caractères').optional(),
    city: z.string().min(2, 'La ville doit contenir au moins 2 caractères').optional(),
    postalCode: z.string().regex(/^[0-9]{4,10}$/, 'Code postal invalide').optional(),
    country: z.string().min(2, 'Le pays doit contenir au moins 2 caractères').optional(),
  }).optional(),
  active: z.boolean().default(true),
});

// ===== COMMANDE =====
export const orderSchema = z.object({
  customerId: z.number().int().positive('Le client doit être un entier positif'),
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled'], {
    errorMap: () => ({ message: 'Statut invalide' }),
  }),
  paymentMethod: z.enum(['credit_card', 'paypal', 'bank_transfer', 'cash_on_delivery'], {
    errorMap: () => ({ message: 'Méthode de paiement invalide' }),
  }),
  paymentStatus: z.enum(['pending', 'completed', 'failed', 'refunded'], {
    errorMap: () => ({ message: 'Statut de paiement invalide' }),
  }),
  shippingAddress: z.object({
    street: z.string().min(5, 'L\'adresse doit contenir au moins 5 caractères'),
    city: z.string().min(2, 'La ville doit contenir au moins 2 caractères'),
    postalCode: z.string().regex(/^[0-9]{4,10}$/, 'Code postal invalide'),
    country: z.string().min(2, 'Le pays doit contenir au moins 2 caractères'),
  }),
  notes: z.string().max(500, 'Les notes ne peuvent pas dépasser 500 caractères').optional(),
});

// ===== PROMOTION =====
export const promotionSchema = z.object({
  productId: z.number().int().positive('Le produit doit être un entier positif'),
  discountPercent: z.number().min(0, 'La réduction doit être entre 0 et 100').max(100, 'La réduction doit être entre 0 et 100').optional(),
  discountAmount: z.number().min(0, 'Le montant doit être positif').optional(),
  description: z.string().max(500, 'La description ne peut pas dépasser 500 caractères').optional(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()),
  active: z.boolean().default(true),
}).refine((data) => {
  // Au moins un type de réduction doit être spécifié
  return data.discountPercent !== undefined || data.discountAmount !== undefined;
}, {
  message: 'Vous devez spécifier soit un pourcentage soit un montant de réduction',
});

// ===== COUPON =====
export const couponSchema = z.object({
  code: z.string().min(3, 'Le code doit contenir au moins 3 caractères').max(20, 'Le code ne peut pas dépasser 20 caractères').toUpperCase(),
  type: z.enum(['percentage', 'fixed'], {
    errorMap: () => ({ message: 'Le type doit être "percentage" ou "fixed"' }),
  }),
  value: z.number().min(0, 'La valeur doit être positive').optional(),
  minOrder: z.number().min(0, 'Le minimum de commande doit être positif').default(0),
  maxDiscount: z.number().min(0, 'La réduction maximum doit être positive').optional(),
  usageLimit: z.number().int().min(1, 'La limite d\'utilisation doit être au moins 1').optional(),
  description: z.string().max(500, 'La description ne peut pas dépasser 500 caractères').optional(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()),
  active: z.boolean().default(true),
}).refine((data) => {
  // Validation conditionnelle selon le type
  if (data.type === 'percentage') {
    return data.value !== undefined && data.value <= 100;
  }
  return data.value !== undefined;
}, {
  message: 'La valeur est invalide pour ce type de coupon',
});

// ===== AVIS =====
export const reviewSchema = z.object({
  productId: z.number().int().positive('Le produit doit être un entier positif'),
  userId: z.number().int().positive('L\'utilisateur doit être un entier positif'),
  rating: z.number().int().min(1, 'La note doit être entre 1 et 5').max(5, 'La note doit être entre 1 et 5'),
  comment: z.string().min(10, 'Le commentaire doit contenir au moins 10 caractères').max(1000, 'Le commentaire ne peut pas dépasser 1000 caractères'),
  approved: z.boolean().default(false),
});

// ===== INVENTAIRE =====
export const inventorySchema = z.object({
  productId: z.number().int().positive('Le produit doit être un entier positif'),
  quantity: z.number().int().min(0, 'La quantité doit être positive').max(100000, 'La quantité ne peut pas dépasser 100000'),
  minStock: z.number().int().min(0, 'Le stock minimum doit être positif').default(5),
  maxStock: z.number().int().min(0, 'Le stock maximum doit être positif').default(100),
  location: z.string().max(100, 'L\'emplacement ne peut pas dépasser 100 caractères').optional(),
}).refine((data) => {
  // Le stock max doit être supérieur au stock min
  return data.maxStock > data.minStock;
}, {
  message: 'Le stock maximum doit être supérieur au stock minimum',
});

// ============================================
// SCHÉMAS DE FILTRE
// ============================================

export const filterSchema = z.object({
  searchTerm: z.string().max(100, 'Le terme de recherche ne peut pas dépasser 100 caractères').optional(),
  status: z.string().optional(),
  category: z.string().optional(),
  dateFrom: z.string().or(z.date()).optional(),
  dateTo: z.string().or(z.date()).optional(),
});

// ============================================
// SCHÉMAS DE CONFIGURATION
// ============================================

export const settingsSchema = z.object({
  siteName: z.string().min(2, 'Le nom du site doit contenir au moins 2 caractères').max(100, 'Le nom du site ne peut pas dépasser 100 caractères'),
  siteDescription: z.string().max(500, 'La description ne peut pas dépasser 500 caractères').optional(),
  maintenanceMode: z.boolean().default(false),
  notifications: z.boolean().default(true),
  emailUpdates: z.boolean().default(true),
  orderAlerts: z.boolean().default(true),
  stockAlerts: z.boolean().default(true),
});

export const emailConfigSchema = z.object({
  host: z.string().min(5, 'L\'hôte doit contenir au moins 5 caractères'),
  port: z.number().int().min(1, 'Le port doit être entre 1 et 65535').max(65535, 'Le port doit être entre 1 et 65535'),
  secure: z.boolean().default(true),
  user: z.string().min(3, 'L\'utilisateur doit contenir au moins 3 caractères'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
  fromEmail: emailSchema,
  fromName: z.string().min(2, 'Le nom de l\'expéditeur doit contenir au moins 2 caractères').max(100, 'Le nom de l\'expéditeur ne peut pas dépasser 100 caractères'),
});

// ============================================
// EXPORT DES SCHÉMAS
// ============================================

export default {
  productSchema,
  categorySchema,
  customerSchema,
  orderSchema,
  promotionSchema,
  couponSchema,
  reviewSchema,
  inventorySchema,
  filterSchema,
  settingsSchema,
  emailConfigSchema,
};
