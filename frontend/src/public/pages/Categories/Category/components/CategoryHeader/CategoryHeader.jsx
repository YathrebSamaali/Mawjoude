// src/public/pages/Categories/components/CategoryHeader/CategoryHeader.jsx
import React from 'react';
import Badge from '../../../../../../shared/components/ui/Badge';

export default function CategoryHeader({ title, description, productCount }) {
  return (
    <header className="mb-6">
      <div className="flex items-center gap-3 mb-3">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{title}</h1>
        <Badge variant="primary" className="text-sm">
          {productCount} produits
        </Badge>
      </div>
      <p className="text-gray-600 text-base leading-relaxed max-w-3xl">{description}</p>
    </header>
  );
}