// src/public/pages/Categories/components/CategorySidebar/CategorySidebar.jsx

import React, { useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";

export default function CategorySidebar({
  subcategories = [],
  filters = {},
  onChange,
}) {
  const [expandedSections, setExpandedSections] = useState({
    subcategory: true,
    price: true,
    rating: true,
    availability: true,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const update = (changes) => {
    onChange?.({
      ...filters,
      ...changes,
    });
  };

  const resetFilters = () => {
    onChange?.({
      subcategory: "",
      brand: "",
      minPrice: "",
      maxPrice: "",
      minRating: 0,
      available: false,
      promotion: false,
    });
  };

  const hasActiveFilters = () => {
    return filters.subcategory || 
           filters.brand || 
           filters.minPrice || 
           filters.maxPrice || 
           filters.minRating > 0 || 
           filters.available || 
           filters.promotion;
  };

  return (
    <aside className="flex-shrink-0 w-64">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">
            Filtres
          </h3>
          {hasActiveFilters() && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary-dark transition-colors"
            >
              <X size={14} />
              Réinitialiser
            </button>
          )}
        </div>

        <div className="p-5 space-y-4">

          {/* Sous-catégorie */}
          <div className="border-b border-gray-100 pb-4">
            <button
              onClick={() => toggleSection('subcategory')}
              className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-3 hover:text-gray-900 transition-colors"
            >
              Sous-catégorie
              {expandedSections.subcategory ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {expandedSections.subcategory && (
              <select
                value={filters.subcategory || ""}
                onChange={(e) => update({ subcategory: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
              >
                <option value="">Toutes les sous-catégories</option>
                {subcategories.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Prix */}
          <div className="border-b border-gray-100 pb-4">
            <button
              onClick={() => toggleSection('price')}
              className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-3 hover:text-gray-900 transition-colors"
            >
              Prix
              {expandedSections.price ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {expandedSections.price && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice || ""}
                  onChange={(e) => update({ minPrice: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                />
                <span className="text-gray-400">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice || ""}
                  onChange={(e) => update({ maxPrice: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-gray-200 text-sm bg-white outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                />
              </div>
            )}
          </div>

          {/* Note */}
          <div className="border-b border-gray-100 pb-4">
            <button
              onClick={() => toggleSection('rating')}
              className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-3 hover:text-gray-900 transition-colors"
            >
              Note
              {expandedSections.rating ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {expandedSections.rating && (
              <div className="space-y-2">
                {[4, 3, 2, 1].map((rating) => (
                  <label key={rating} className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={filters.minRating >= rating}
                      onChange={(e) => update({ minRating: e.target.checked ? rating : 0 })}
                      className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary transition-all"
                    />
                    <span className="group-hover:text-gray-900 transition-colors">
                      {rating}★ & above
                    </span>
                  </label>
                ))}
                <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={filters.minRating === 5}
                    onChange={(e) => update({ minRating: e.target.checked ? 5 : 0 })}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary transition-all"
                  />
                  <span className="group-hover:text-gray-900 transition-colors">
                    5★ only
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* Disponibilité et Promotion */}
          <div>
            <button
              onClick={() => toggleSection('availability')}
              className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-3 hover:text-gray-900 transition-colors"
            >
              Disponibilité
              {expandedSections.availability ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {expandedSections.availability && (
              <div className="space-y-3">
                <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={Boolean(filters.available)}
                    onChange={(e) => update({ available: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary transition-all"
                  />
                  <span className="group-hover:text-gray-900 transition-colors">
                    Disponible uniquement
                  </span>
                </label>

                <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={Boolean(filters.promotion)}
                    onChange={(e) => update({ promotion: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary transition-all"
                  />
                  <span className="group-hover:text-gray-900 transition-colors">
                    En promotion
                  </span>
                </label>
              </div>
            )}
          </div>

        </div>
      </div>
    </aside>
  );
}