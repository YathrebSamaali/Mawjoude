// Couleurs d'avatar partagées
const AVATAR_COLORS = [
  '#f7971e', // orange
  '#24eddc', // turquoise
  '#fb0b0b', // rouge
  '#f47575', // rose
  '#ffa845', // orange
  '#46ffc4', // vert clair
  '#bfbcf6', // violet clair
  '#eb76c4', // rose vif
  '#6af163', // vert
  '#d3eb38', // jaune-vert
  '#83e1f9', // bleu clair
  '#9333ea'  // violet
];

/**
 * Génère une couleur d'avatar basée sur le nom
 */
export const getAvatarColor = (name) => {
  if (!name) return '#6c757d';
  
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

/**
 * Éclaircit une couleur hexadécimale
 */
export const lightenColor = (hex, percent) => {
  const normalized = hex.replace('#', '');
  const value = normalized.length === 3 
    ? normalized.split('').map((char) => char + char).join('') 
    : normalized;
  const number = parseInt(value, 16);

  let red = (number >> 16) & 255;
  let green = (number >> 8) & 255;
  let blue = number & 255;

  const step = percent / 100;
  red = Math.round(red + (255 - red) * step);
  green = Math.round(green + (255 - green) * step);
  blue = Math.round(blue + (255 - blue) * step);

  return `#${[red, green, blue].map((channel) => 
    channel.toString(16).padStart(2, '0')
  ).join('')}`;
};

/**
 * Obtient le style CSS pour un avatar
 */
export const getAvatarStyle = (name) => {
  const baseColor = getAvatarColor(name);
  const highlightColor = lightenColor(baseColor, 18);
  return {
    background: `linear-gradient(135deg, ${baseColor} 0%, ${highlightColor} 100%)`,
  };
};

/**
 * Obtient les initiales à partir d'un nom
 */
export const getInitials = (name) => {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  
  if (parts.length >= 2) {
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }
  
  return parts[0].substring(0, 2).toUpperCase();
};

/**
 * Vérifie si un avatar doit être affiché comme cercle ou carré
 */
export const getAvatarShape = (variant = 'circle') => {
  return variant === 'circle' ? '50%' : '8px';
};

/**
 * Obtient la taille d'avatar en fonction du variant
 */
export const getAvatarSize = (size = 'md') => {
  const sizes = {
    sm: { width: 32, height: 32, fontSize: 12 },
    md: { width: 48, height: 48, fontSize: 15 },
    lg: { width: 60, height: 60, fontSize: 18 },
    xl: { width: 80, height: 80, fontSize: 24 },
  };
  return sizes[size] || sizes.md;
};