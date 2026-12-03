// src/admin/components/shared/AdminFilterButton.jsx
import React, { memo } from 'react';
import { Filter } from 'lucide-react';
import './AdminFilterButton.css';

const AdminFilterButton = memo(function AdminFilterButton({
  activeFilterCount = 0,
  onClick,
  isActive = false,
  disabled = false,
  className = '',
  ariaLabel = 'Filtres',
}) {
  return (
    <button
      type="button"
      className={`admin-filter-button ${isActive ? 'active' : ''} ${disabled ? 'disabled' : ''} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={isActive}
    >
      <Filter size={16} aria-hidden="true" />
      <span>Filtres</span>
      {activeFilterCount > 0 && (
        <span className="admin-filter-badge" aria-label={`${activeFilterCount} filtres actifs`}>
          {activeFilterCount}
        </span>
      )}
    </button>
  );
});

export default AdminFilterButton;
