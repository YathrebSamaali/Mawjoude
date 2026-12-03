// src/admin/components/shared/AdminButton.jsx
import React, { memo } from 'react';
import { Loader2 } from 'lucide-react';
import '../../styles/admin-standard.css';

const AdminButton = memo(function AdminButton({
  children,
  variant = 'primary',
  size = 'md',
  shape = 'rounded', // rounded, square, pill
  disabled = false,
  loading = false,
  icon,
  onClick,
  type = 'button',
  className = '',
  fullWidth = false,
  customColor = null, // Permet une couleur personnalisée
  customBg = null, // Permet un background personnalisé
  gradient = false, // Effet gradient
  shadow = false, // Effet d'ombre
  ...props
}) {
  const baseClasses = 'admin-btn';
  const variantClasses = `admin-btn-${variant}`;
  const sizeClasses = size !== 'md' ? `admin-btn-${size}` : '';
  const widthClass = fullWidth ? 'w-full' : '';
  
  // Variantes de forme
  const shapeClasses = {
    rounded: 'rounded-md',
    square: 'rounded-none',
    pill: 'rounded-full'
  }[shape] || 'rounded-md';
  
  // Styles personnalisés
  const customStyle = {};
  if (customColor) customStyle.color = customColor;
  if (customBg) customStyle.backgroundColor = customBg;
  
  // Classes conditionnelles
  const gradientClass = gradient ? 'bg-gradient-to-r from-blue-500 to-purple-600' : '';
  const shadowClass = shadow ? 'shadow-lg hover:shadow-xl' : '';
  
  const classes = [
    baseClasses,
    variantClasses,
    sizeClasses,
    widthClass,
    shapeClasses,
    gradientClass,
    shadowClass,
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      style={customStyle}
      aria-disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      {loading && (
        <Loader2 
          size={16} 
          className="animate-spin" 
          aria-hidden="true"
        />
      )}
      {!loading && icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </button>
  );
});

export default AdminButton;
