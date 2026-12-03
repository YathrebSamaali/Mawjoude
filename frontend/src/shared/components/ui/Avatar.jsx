// src/shared/components/ui/Avatar.jsx
import React from 'react';

export default function Avatar({ 
  name,
  src,
  size = 'md',
  className = '',
  status = null,
  onClick
}) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  const statusColors = {
    online: 'bg-emerald-500',
    offline: 'bg-gray-400',
    busy: 'bg-red-500',
    away: 'bg-yellow-500',
  };

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return parts[0].charAt(0) + parts[1].charAt(0);
    }
    return name.substring(0, 2).toUpperCase();
  };

  const colors = [
    'bg-amber-500', 'bg-blue-500', 'bg-emerald-500', 
    'bg-purple-500', 'bg-red-500', 'bg-pink-500',
    'bg-indigo-500', 'bg-teal-500', 'bg-rose-500'
  ];
  const colorIndex = name ? name.length % colors.length : 0;

  return (
    <div 
      className={`
        relative flex-shrink-0 rounded-full overflow-hidden
        ${sizes[size] || sizes.md}
        ${onClick ? 'cursor-pointer hover:opacity-80' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {src ? (
        <img src={src} alt={name} className="w-full h-full object-cover" />
      ) : (
        <div className={`
          w-full h-full flex items-center justify-center font-semibold text-white
          ${colors[colorIndex]}
        `}>
          {getInitials(name)}
        </div>
      )}
      {status && (
        <span className={`
          absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white
          ${statusColors[status] || 'bg-gray-400'}
        `} />
      )}
    </div>
  );
}