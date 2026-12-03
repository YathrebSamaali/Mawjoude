import { formatDate } from '../../../shared/utils/dateUtils';
import { formatPrice } from '../../../shared/utils/formatters';
import { normalizeImageUrl } from '../../../shared/utils/imageUtils';

export const normalizePhoneNumber = (value) => {
  if (value === null || value === undefined) return '';

  const digits = String(value).replace(/\D/g, '');
  if (!digits) return '';

  const digitsWithoutPrefix = digits.startsWith('216')
    ? digits.slice(3)
    : digits.startsWith('33')
      ? digits.slice(2)
      : digits;

  return digitsWithoutPrefix.slice(0, 8);
};

/**
 * Transforme un utilisateur du backend en format client pour le frontend.
 * @param {Object} user - Utilisateur provenant de l'API
 * @returns {Object} Client formaté pour l'affichage
 */
export const mapUserToCustomer = (user) => {
  if (!user) {
    return {
      id: 0,
      name: 'Client inconnu',
      email: '-',
      phone: '-',
      status: 'Inactif',
      orders: 0,
      spent: '0.00 TND',
      joined: '-',
      rating: 0,
      lastOrder: '-',
      address: '',
      avatar: '?',
      profileImage: null,
      tier: 'Bronze',
      points: 0,
    };
  }

  let status = 'Actif';
  if (user.active === false || user.status === 'INACTIVE' || user.status === 'Inactif') {
    status = 'Inactif';
  } else if (user.active === true || user.status === 'ACTIVE' || user.status === 'Actif') {
    status = 'Actif';
  }

  let tier = 'Bronze';
  const orders = user.orders ?? user.totalOrders ?? 0;
  const points = user.points ?? 0;

  if (points >= 1000 || orders >= 20) {
    tier = 'Platine';
  } else if (points >= 500 || orders >= 10) {
    tier = 'Or';
  } else if (points >= 200 || orders >= 5) {
    tier = 'Argent';
  }

  let joined = '-';
  if (user.createdAt) {
    try {
      joined = formatDate(user.createdAt, 'yyyy-MM-dd');
    } catch {
      joined = '-';
    }
  } else if (user.joined) {
    joined = user.joined;
  }

  let lastOrder = '-';
  if (user.lastOrder) {
    try {
      lastOrder = formatDate(user.lastOrder, 'yyyy-MM-dd');
    } catch {
      lastOrder = '-';
    }
  } else if (user.lastOrderDate) {
    lastOrder = user.lastOrderDate;
  }

  const spentValue = user.spent ?? user.totalSpent ?? 0;
  const spent = formatPrice(spentValue);

  const phoneValue = user.phoneNumber || user.phone || user.telephone || '';

  return {
    id: user.id || user._id || 0,
    name: user.name || user.fullName || user.username || 'Client sans nom',
    email: user.email || '-',
    phone: phoneValue ? normalizePhoneNumber(phoneValue) : '-',
    status,
    orders,
    spent,
    joined,
    rating: user.rating ?? 5,
    lastOrder,
    address: user.address || user.adresse || '',
    avatar: (user.name || user.username || 'U').charAt(0).toUpperCase(),
    profileImage: normalizeImageUrl(
      user.profileImage || user.profilePicture || user.avatarUrl || user.avatar
    ),
    tier,
    points,
    city: user.city || user.ville || '',
    zipCode: user.zipCode || user.codePostal || '',
    role: user.role || 'ROLE_USER',
  };
};

/**
 * Transforme un client du frontend en format utilisateur pour le backend.
 * @param {Object} customer - Client formaté pour le frontend
 * @returns {Object} Utilisateur pour l'API
 */
export const mapCustomerToUser = (customer) => ({
  name: customer.name,
  email: customer.email,
  password: customer.password || '',
  phoneNumber: normalizePhoneNumber(customer.phone || customer.phoneNumber || ''),
  address: customer.address || '',
  city: customer.city || '',
  zipCode: customer.zipCode || '',
  role: customer.role || 'ROLE_USER',
  active: customer.status === 'Actif',
});

export default {
  mapUserToCustomer,
  mapCustomerToUser,
};