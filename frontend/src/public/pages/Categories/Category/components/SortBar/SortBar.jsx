// src/public/pages/Categories/components/SortBar/SortBar.jsx
import React, { useEffect, useState } from 'react';
import { Search, X, Grid3X3, List } from 'lucide-react';

export default function SortBar({ sortBy, onSortChange, onSearchChange, searchValue = '', viewMode, onViewModeChange }) {
  const [localSearch, setLocalSearch] = useState(searchValue);

  // Sync local state with parent searchValue
  useEffect(() => {
    setLocalSearch(searchValue);
  }, [searchValue]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setLocalSearch(value);
    onSearchChange?.(value);
  };

  const handleClearSearch = () => {
    setLocalSearch('');
    onSearchChange?.('');
  };

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
      <form className="search-input-with-icon rounded-full" onSubmit={(e) => e.preventDefault()}>
        <Search size={16} className="search-icon-inside" />
        <input
          type="text"
          placeholder="Rechercher des produits..."
          value={localSearch}
          onChange={handleSearchChange}
          aria-label="Recherche de produits"
        />
        {localSearch && (
          <button type="button" className="clear-button" onClick={handleClearSearch}>
            <X size={14} />
          </button>
        )}
      </form>
      
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <span className="text-sm text-gray-500 whitespace-nowrap">Trier par</span>
        <select
          value={sortBy}
          onChange={(e) => onSortChange?.(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
        >
          <option value="featured">Sélection</option>
          <option value="price-asc">Prix croissant</option>
          <option value="price-desc">Prix décroissant</option>
          <option value="newest">Nouveautés</option>
          <option value="rating">Meilleures notes</option>
        </select>

        <div className="flex gap-1 p-1 bg-gray-100 rounded-lg ml-2">
          <button
            onClick={() => onViewModeChange?.('grid')}
            className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
            aria-label="Vue grille"
          >
            <Grid3X3 size={18} />
          </button>
          <button
            onClick={() => onViewModeChange?.('list')}
            className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
            aria-label="Vue liste"
          >
            <List size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}