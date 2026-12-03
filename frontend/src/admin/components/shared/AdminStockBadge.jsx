import React from 'react';
import AdminBadge from './AdminBadge';

export default function AdminStockBadge({ stock, stockStatus, minStock = 5, maxStock = 100, className = '' }) {
  // Use backend stockStatus if provided, otherwise fall back to local calculation
  const status = stockStatus || (() => {
    const isOutOfStock = stock <= 0;
    const isLowStock = !isOutOfStock && stock < minStock;
    const isOverStock = !isOutOfStock && maxStock && stock > maxStock;
    
    if (isOutOfStock) return 'Rupture de stock';
    if (isLowStock) return 'Stock faible';
    if (isOverStock) return 'Surstock';
    return 'En stock';
  })();

  // Map backend status to badge variant and display text
  const statusConfig = {
    'Rupture de stock': { variant: 'danger', text: 'Rupture' },
    'Stock faible': { variant: 'warning', text: 'Stock bas' },
    'En stock': { variant: 'success', text: 'En stock' },
    'Surstock': { variant: 'info', text: 'Surstock' },
  };

  const config = statusConfig[status] || statusConfig['En stock'];

  return (
    <AdminBadge variant={config.variant} size="md" className={`admin-stock-badge ${className}`}>
      {config.text}
    </AdminBadge>
  );
}
