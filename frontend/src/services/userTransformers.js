// src/services/userTransformers.js
import { formatDate } from '../shared/utils/dateUtils';
import { formatPrice } from '../shared/utils/formatters';

export const userTransformers = {
  transformUser: (u) => ({
    id: u?.id || u?._id || null,
    name: u?.name || `${u?.firstName || ''} ${u?.lastName || ''}`.trim() || 'Utilisateur',
    email: u?.email || '-',
    phoneNumber: u?.phone || u?.phoneNumber || '',
    address: u?.address || '',
    city: u?.city || '',
    zipCode: u?.zipCode || u?.postalCode || '',
    role: u?.role || 'ROLE_USER',
    status: (u?.active === undefined || u?.active === null) ? 'Inconnu' : (u.active ? 'Actif' : 'Inactif'),
    ordersCount: u?.orders?.length ?? u?.ordersCount ?? 0,
    spent: formatPrice(u?.spent ?? u?.totalSpent ?? 0),
    joinedAt: u?.createdAt ? formatDate(u.createdAt, 'yyyy-MM-dd') : '-',
    avatar: u?.avatar || u?.profileImage || u?.profilePicture || null,
  }),

  // Light transform for wishlist / cart items if needed
  transformProductLite: (p) => ({
    id: p?.id || p?._id,
    name: p?.name || p?.title || 'Produit',
    price: formatPrice(p?.price ?? p?.amount ?? 0),
    image: p?.imageUrl || p?.image || null,
    available: p?.stock === undefined ? true : p.stock > 0,
  })
};

export default userTransformers;
