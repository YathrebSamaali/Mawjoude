// src/admin/components/shared/AdminStatusSwitch.jsx
import React, { useState } from 'react';
import Switch from '../../../shared/components/ui/Switch';
import './AdminStatusSwitch.css';

export default function AdminStatusSwitch({
  checked = false,
  onChange,
  disabled = false,
  loading = false,
  size = 'sm',
  ariaLabel,
  showLabel = false,
  label = '',
}) {
  const [internalLoading, setInternalLoading] = useState(false);

  const handleChange = async (newChecked, event) => {
    if (disabled || loading || internalLoading) return;

    setInternalLoading(true);
    try {
      await onChange?.(newChecked, event);
    } finally {
      setInternalLoading(false);
    }
  };

  const isDisabled = disabled || loading || internalLoading;

  return (
    <div className="admin-status-switch-wrapper">
      <Switch
        checked={checked}
        onChange={handleChange}
        disabled={isDisabled}
        size={size}
        ariaLabel={ariaLabel}
        className={loading || internalLoading ? 'is-loading' : ''}
      />
      {showLabel && label && (
        <span className="admin-status-switch-label">{label}</span>
      )}
    </div>
  );
}
