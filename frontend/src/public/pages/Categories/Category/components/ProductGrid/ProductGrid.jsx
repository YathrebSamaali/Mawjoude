// src/public/pages/Categories/components/ProductGrid/ProductGrid.jsx
import React from 'react';
import ProductCard from '../../../../../../shared/components/ui/ProductCard';
import { Package } from 'lucide-react';

export default function ProductGrid({ products = [], viewMode = 'grid', onAddToCart, onToggleWishlist, userRole = 'USER' }) {
  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <Package size={40} className="text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun produit trouvé</h3>
        <p className="text-gray-500 text-center max-w-md">
          Essayez d'ajuster vos filtres ou votre recherche pour trouver ce que vous cherchez.
        </p>
      </div>
    );
  }

  return (
    <div className={`grid transition-all duration-300 ${
      viewMode === 'grid' 
        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-6' 
        : 'grid-cols-1 gap-6'
    }`}>
      {products.map((product, index) => (
        <div 
          key={product.id} 
          className="animate-fade-in"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <ProductCard 
            product={product} 
            viewMode={viewMode}
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            userRole={userRole}
          />
        </div>
      ))}
    </div>
  );
}