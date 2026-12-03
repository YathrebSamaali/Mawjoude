// src/shared/components/ui/Badge.jsx
import React from 'react';

const VARIANTS = {
  default: 'bg-gray-100 text-gray-800',
  primary: 'bg-primary-50 text-primary-700 border border-primary-100',
  success: 'bg-green-50 text-green-700 border border-green-200',
  danger: 'bg-red-50 text-red-700 border border-red-200',
  warning: 'bg-amber-50 text-amber-700 border border-amber-200',
  info: 'bg-blue-50 text-blue-700 border border-blue-200',
};

export default function Badge({ children, variant = 'default', className = '', ...props }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${VARIANTS[variant] || VARIANTS.default} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
