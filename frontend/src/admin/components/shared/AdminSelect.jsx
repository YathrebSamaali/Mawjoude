// src/admin/components/shared/AdminSelect.jsx
import React from 'react';
import { ChevronDown } from 'lucide-react';
import '../../styles/admin-standard.css';

export default function AdminSelect({
  label,
  placeholder = 'Sélectionner...',
  value,
  onChange,
  options = [],
  disabled = false,
  error,
  fullWidth = true,
  className = '',
  variant = 'outlined', // outlined, filled, modern, minimalist
  customBorderColor = null,
  customBg = null,
  size = 'md', // sm, md, lg
  ...props
}) {
  const baseClasses = 'admin-input admin-select';
  const widthClass = fullWidth ? 'w-full' : '';
  const errorClass = error ? 'border-red-500 focus:border-red-500' : '';
  
  // Variantes de styles visuels
  const variantClasses = {
    outlined: 'border-2 bg-white',
    filled: 'border-0 bg-gray-100',
    modern: 'border border-gray-300 bg-white rounded-lg',
    minimalist: 'border-0 border-b bg-transparent rounded-none'
  }[variant] || 'border-2 bg-white';
  
  // Tailles
  const sizeClasses = {
    sm: 'h-8 text-sm px-2',
    md: 'h-10 text-base px-3',
    lg: 'h-12 text-lg px-4'
  }[size] || 'h-10 text-base px-3';
  
  // Styles personnalisés
  const customStyle = {};
  if (customBorderColor) customStyle.borderColor = customBorderColor;
  if (customBg) customStyle.backgroundColor = customBg;
  
  const classes = [
    baseClasses,
    widthClass,
    errorClass,
    variantClasses,
    sizeClasses,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={`flex flex-col gap-1 ${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          className={classes}
          value={value}
          onChange={onChange}
          disabled={disabled}
          style={customStyle}
          {...props}
        >
          {placeholder && (
            <option value="">{placeholder}</option>
          )}
          {options.map((option) => (
            <option 
              key={option.value} 
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown 
          size={16} 
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" 
        />
      </div>
      {error && (
        <span className="text-xs text-red-500">{error}</span>
      )}
    </div>
  );
}
