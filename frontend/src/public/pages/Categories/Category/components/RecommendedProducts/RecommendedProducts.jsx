// src/public/pages/Categories/components/RecommendedProducts/RecommendedProducts.jsx
import React from 'react';
import ProductCard from '../../../../../../shared/components/ui/ProductCard';

export default function RecommendedProducts({ products = [], userRole = 'USER', onToggleWishlist }) {
  if (!products.length) return null;

  return (
    <section className="mt-8">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Produits recommandés</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-6">
        {products.map((product) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            userRole={userRole}
            onToggleWishlist={onToggleWishlist}
          />
        ))}
      </div>
    </section>
  );
}