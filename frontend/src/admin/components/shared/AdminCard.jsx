// src/admin/components/shared/AdminCard.jsx
import React from 'react';
import '../../styles/admin-standard.css';

export default function AdminCard({
  title,
  subtitle,
  icon,
  children,
  actions,
  footer,
  className = '',
  padding = 'md',
  variant = 'default', // default, glassmorphism, gradient, bordered, minimalist, elevated
  loading = false,
  customBg = null, // Background personnalisé
  customBorder = null, // Bordure personnalisée
  customShadow = null, // Ombre personnalisée
  hoverEffect = true, // Effet au survol
  accentColor = null, // Couleur d'accentuation
}) {
  const baseClasses = 'admin-card';
  
  // Variantes de styles visuels
  const variantClasses = {
    default: 'bg-white border border-gray-200',
    glassmorphism: 'bg-white/80 backdrop-blur-md border border-white/20',
    gradient: 'bg-gradient-to-br from-blue-50 to-purple-50 border-0',
    bordered: 'bg-white border-2 border-gray-300',
    minimalist: 'bg-transparent border-0 shadow-none',
    elevated: 'bg-white border-0 shadow-xl'
  }[variant] || 'bg-white border border-gray-200';
  
  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  }[padding] || 'p-6';
  
  const hoverClass = hoverEffect ? 'hover:shadow-lg transition-shadow duration-300' : '';
  
  // Styles personnalisés
  const customStyle = {};
  if (customBg) customStyle.backgroundColor = customBg;
  if (customBorder) customStyle.borderColor = customBorder;
  if (customShadow) customStyle.boxShadow = customShadow;
  if (accentColor) customStyle.borderTopColor = accentColor;
  
  const classes = [
    baseClasses,
    variantClasses,
    paddingClasses,
    hoverClass,
    className
  ].filter(Boolean).join(' ');

  if (loading) {
    return (
      <div className={`${classes} opacity-60`}>
        <div className="flex flex-col gap-3">
          <div className="h-4 bg-gray-200 rounded animate-pulse" style={{ width: '60%' }} />
          <div className="h-4 bg-gray-200 rounded animate-pulse" style={{ width: '80%' }} />
          <div className="h-4 bg-gray-200 rounded animate-pulse" style={{ width: '40%' }} />
        </div>
      </div>
    );
  }

  return (
    <div className={classes} style={customStyle}>
      {(title || subtitle || icon || actions) && (
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            {icon && <span className="flex-shrink-0">{icon}</span>}
            <div>
              {title && (
                <h3 className="text-lg font-semibold text-gray-900" style={{ color: accentColor || '#111827' }}>
                  {title}
                </h3>
              )}
              {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
            </div>
          </div>
          {actions && (
            <div className="flex items-center gap-2">
              {actions}
            </div>
          )}
        </div>
      )}
      <div className="min-h-0">
        {children}
      </div>
      {footer && (
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
          {footer}
        </div>
      )}
    </div>
  );
}
