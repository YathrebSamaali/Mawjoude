// src/admin/components/common/AdminToolbar.jsx
// Composant de toolbar standardisé pour toutes les pages admin

import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Filter, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import './AdminToolbar.css';

const AdminToolbar = memo(function AdminToolbar({
  searchPlaceholder,
  searchTerm = '',
  onSearchChange,
  filterButton,
  sortOptions = [],
  sortValue = '',
  onSortChange,
  rightContent,
  className = '',
}) {
  const { t } = useTranslation();
  const defaultSearchPlaceholder = searchPlaceholder || t('common.searchPlaceholder');

  return (
    <div className={`admin-toolbar ${className}`} role="toolbar" aria-label={t('common.toolbar')}>
      {/* Partie gauche : Recherche, Filtres, Tri */}
      <div className="toolbar-left">
        {/* Barre de recherche */}
        <div className="search-wrapper" role="search">
          <Search size={18} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            placeholder={defaultSearchPlaceholder}
            value={searchTerm}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="search-input"
            aria-label={defaultSearchPlaceholder}
          />
          {searchTerm && (
            <button 
              type="button" 
              className="search-clear" 
              onClick={() => onSearchChange?.('')}
              aria-label={t('common.clearSearch')}
            >
              ✕
            </button>
          )}
        </div>

        {/* Boutons/Filtres dynamiques */}
        {filterButton && (
          <div className="filter-controls" role="group" aria-label={t('common.filters')}>
            {filterButton}
          </div>
        )}

        {/* Menu Trier par */}
        {sortOptions.length > 0 && (
          <div className="sort-controls">
            <label htmlFor="sort-select" className="sort-label">{t('common.sortBy')}</label>
            <select
              id="sort-select"
              value={sortValue}
              onChange={(e) => onSortChange?.(e.target.value)}
              className="sort-select"
              aria-label={t('common.sortBy')}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="sort-icon" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Partie droite : Contenu personnalisé */}
      <div className="toolbar-right" role="region" aria-label={t('common.actionsAndStats')}>
        {rightContent}
      </div>
    </div>
  );
});

export default AdminToolbar;
