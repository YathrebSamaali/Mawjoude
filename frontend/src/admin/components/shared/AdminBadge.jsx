// src/admin/components/shared/AdminBadge.jsx
import React from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  Star, 
  Crown, 
  Clock, 
  Percent,
  Tag,
  Flame
} from 'lucide-react';
import { getBadgeConfig, getBadgeDisplayText, ICON_TYPES } from '../../../shared/config/badgeConfig';

// Icon component mapping
const IconComponent = ({ type, size = 12 }) => {
  const iconMap = {
    [ICON_TYPES.SPARKLES]: <Sparkles size={size} />,
    [ICON_TYPES.TRENDING_UP]: <TrendingUp size={size} />,
    [ICON_TYPES.STAR]: <Star size={size} />,
    [ICON_TYPES.CROWN]: <Crown size={size} />,
    [ICON_TYPES.CLOCK]: <Clock size={size} />,
    [ICON_TYPES.PERCENT]: <Percent size={size} />,
    [ICON_TYPES.TAG]: <Tag size={size} />,
    [ICON_TYPES.FLAME]: <Flame size={size} />,
  };

  return iconMap[type] || null;
};

export default function AdminBadge({ 
  children, 
  variant = 'default',
  size = 'md',
  className = '',
  icon = null,
  customColor = null,
  badgeText = null
}) {
  // If badgeText is provided, use centralized config
  // Only use customColor if it's a valid non-empty string
  const validCustomColor = customColor && customColor.trim() !== '' ? customColor : null;
  const config = badgeText ? getBadgeConfig(badgeText, validCustomColor) : null;
  
  // Use config or fallback to variant-based styling
  const backgroundColor = config?.backgroundColor || null;
  const textColor = config?.textColor || null;
  const borderColor = config?.borderColor || null;
  const iconType = config?.iconType || null;
  
  const variants = {
    default: 'badge-secondary',
    primary: 'badge-primary',
    success: 'badge-success',
    danger: 'badge-danger',
    warning: 'badge-warning',
    info: 'badge-info',
  };

  const sizes = {
    sm: 'badge-sm',
    md: 'badge-md',
    lg: 'badge-lg',
  };

  // Determine which className to use
  const variantClass = config?.className || variants[variant] || variants.default;

  const style = {
    ...(backgroundColor && { backgroundColor }),
    ...(textColor && { color: textColor }),
    ...(borderColor && { borderColor }),
  };

  return (
    <span 
      className={`
        badge
        ${variantClass}
        ${sizes[size] || sizes.md}
        ${className}
      `}
      style={style}
    >
      {(icon || iconType) && (
        <span className="flex-shrink-0" style={{ marginRight: '4px' }}>
          {icon || <IconComponent type={iconType} />}
        </span>
      )}
      {children}
    </span>
  );
}
