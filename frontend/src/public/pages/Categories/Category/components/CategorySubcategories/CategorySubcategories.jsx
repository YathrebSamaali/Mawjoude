// src/public/pages/Categories/components/CategorySubcategories/CategorySubcategories.jsx
import React from 'react';
import { Link, useParams } from 'react-router-dom';

export default function CategorySubcategories({ subcategories = [] }) {
  const { categorySlug } = useParams();

  if (!subcategories.length) return null;

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Sous-catégories</h3>
      <div className="flex flex-wrap gap-3">
        {subcategories.map((subcategory) => (
          <Link
            key={subcategory.id}
            to={`/categories/${categorySlug}/${subcategory.slug}`}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:border-primary hover:text-primary transition-colors"
          >
            {subcategory.name}
          </Link>
        ))}
      </div>
    </div>
  );
}