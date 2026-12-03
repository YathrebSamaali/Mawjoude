// src/admin/components/shared/AdminFilterPanel.jsx
import React, { useState, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import AdminButton from './AdminButton';
import AdminInput from './AdminInput';
import AdminSelect from './AdminSelect';
import './AdminFilterPanel.css';

const AdminFilterPanel = memo(function AdminFilterPanel({
  isOpen = false,
  onClose,
  filters = [],
  onApply,
  onReset,
  className = '',
  title
}) {
  const { t } = useTranslation();
  const defaultTitle = title || t('common.filters');
  
  const [filterValues, setFilterValues] = useState({});

  const handleChange = (key, value) => {
    setFilterValues(prev => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    onApply?.(filterValues);
    onClose?.();
  };

  const handleReset = () => {
    setFilterValues({});
    onReset?.();
  };

  const handleClose = () => {
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <div className={`admin-filter-panel-overlay ${className}`} onClick={handleClose}>
      <div className="admin-filter-panel" onClick={(e) => e.stopPropagation()}>
        <div className="admin-filter-panel-header">
          <h3 className="admin-filter-panel-title">{defaultTitle}</h3>
          <button
            className="admin-filter-panel-close"
            onClick={handleClose}
            aria-label={t('common.closeFilters')}
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-filter-panel-content">
          <div className="admin-filter-grid">
            {filters.map((filter) => (
              <div key={filter.key} className={`admin-filter-item ${filter.fullWidth ? 'full-width' : ''}`}>
                <label 
                  className="admin-filter-label"
                  htmlFor={`filter-${filter.key}`}
                >
                  {filter.label}
                </label>
                {filter.type === 'select' ? (
                  <AdminSelect
                    id={`filter-${filter.key}`}
                    value={filterValues[filter.key] || ''}
                    onChange={(e) => handleChange(filter.key, e.target.value)}
                    options={filter.options || []}
                    placeholder={filter.placeholder || t('common.all')}
                    aria-label={filter.label}
                  />
                ) : filter.type === 'date' ? (
                  <AdminInput
                    id={`filter-${filter.key}`}
                    type="date"
                    value={filterValues[filter.key] || ''}
                    onChange={(e) => handleChange(filter.key, e.target.value)}
                    aria-label={filter.label}
                  />
                ) : filter.type === 'range' ? (
                  <div className="admin-filter-range" role="group" aria-label={`${filter.label} - ${t('common.valueRange')}`}>
                    <AdminInput
                      id={`filter-${filter.key}-min`}
                      type="number"
                      placeholder={t('common.min')}
                      value={filterValues[`${filter.key}_min`] || ''}
                      onChange={(e) => handleChange(`${filter.key}_min`, e.target.value)}
                      aria-label={`${filter.label} ${t('common.minimum')}`}
                    />
                    <span className="admin-filter-range-separator" aria-hidden="true">—</span>
                    <AdminInput
                      id={`filter-${filter.key}-max`}
                      type="number"
                      placeholder={t('common.max')}
                      value={filterValues[`${filter.key}_max`] || ''}
                      onChange={(e) => handleChange(`${filter.key}_max`, e.target.value)}
                      aria-label={`${filter.label} ${t('common.maximum')}`}
                    />
                  </div>
                ) : filter.type === 'dateRange' ? (
                  <div className="admin-filter-date-range" role="group" aria-label={`${filter.label} - ${t('common.dateRange')}`}>
                    <AdminInput
                      id={`filter-${filter.key}-start`}
                      type="date"
                      placeholder={filter.startPlaceholder || t('common.startDate')}
                      value={filterValues[`${filter.key}_start`] || ''}
                      onChange={(e) => handleChange(`${filter.key}_start`, e.target.value)}
                      aria-label={`${filter.label} ${t('common.startDate')}`}
                    />
                    <span className="admin-filter-range-separator" aria-hidden="true">—</span>
                    <AdminInput
                      id={`filter-${filter.key}-end`}
                      type="date"
                      placeholder={filter.endPlaceholder || t('common.endDate')}
                      value={filterValues[`${filter.key}_end`] || ''}
                      onChange={(e) => handleChange(`${filter.key}_end`, e.target.value)}
                      aria-label={`${filter.label} ${t('common.endDate')}`}
                    />
                  </div>
                ) : filter.type === 'checkbox' ? (
                  <label className="admin-filter-checkbox">
                    <input
                      id={`filter-${filter.key}`}
                      type="checkbox"
                      checked={Boolean(filterValues[filter.key])}
                      onChange={(e) => handleChange(filter.key, e.target.checked)}
                      className="admin-filter-checkbox-input"
                      aria-label={filter.checkboxLabel || t('common.activate')}
                    />
                    <span>{filter.checkboxLabel || t('common.activate')}</span>
                  </label>
                ) : (
                  <AdminInput
                    id={`filter-${filter.key}`}
                    type="text"
                    placeholder={filter.placeholder || t('common.searchPlaceholder')}
                    value={filterValues[filter.key] || ''}
                    onChange={(e) => handleChange(filter.key, e.target.value)}
                    aria-label={filter.label}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="admin-filter-panel-footer">
          <AdminButton 
            variant="secondary" 
            size="sm"
            onClick={handleReset}
            icon={<X size={14} />}
            aria-label={t('common.resetFilters')}
          >
            {t('common.reset')}
          </AdminButton>
          <AdminButton 
            variant="primary" 
            size="sm"
            onClick={handleApply}
            aria-label={t('common.applyFilters')}
          >
            {t('common.apply')}
          </AdminButton>
        </div>
      </div>
    </div>
  );
});

export default AdminFilterPanel;
