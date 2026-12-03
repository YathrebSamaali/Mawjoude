// src/auth/utils/authHelpers.js

/**
 * Vérifie si l'utilisateur a le rôle admin
 */
export const isAdmin = (user) => {
  return user?.role === 'ROLE_ADMIN' || user?.role === 'ADMIN';
};

/**
 * Vérifie si l'utilisateur a le rôle user
 */
export const isUser = (user) => {
  return user?.role === 'ROLE_USER' || user?.role === 'USER';
};

/**
 * Obtient le nom d'affichage de l'utilisateur
 */
export const getUserDisplayName = (user) => {
  if (!user) return 'Invité';
  return user.name || user.username || user.email || 'Utilisateur';
};

/**
 * Obtient les initiales de l'utilisateur pour l'avatar
 */
export const getUserInitials = (user) => {
  if (!user) return '?';
  if (user.name) {
    const parts = user.name.split(' ');
    if (parts.length >= 2) {
      return parts[0][0] + parts[1][0];
    }
    return user.name.substring(0, 2);
  }
  return user.email?.substring(0, 2).toUpperCase() || 'U';
};

/**
 * Formate le rôle pour l'affichage
 */
export const formatRole = (role) => {
  if (!role) return 'Utilisateur';
  return role.replace('ROLE_', '');
};

/**
 * Vérifie si le token est expiré
 */
export const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
};

/**
 * Extrait les informations du token
 */
export const parseToken = (token) => {
  if (!token) return null;
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
};