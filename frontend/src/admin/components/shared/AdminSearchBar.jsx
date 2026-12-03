// src/admin/components/shared/AdminSearchBar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import './AdminSearchBar.css';

export default function AdminSearchBar({
  placeholder = 'Rechercher...',
  value = '',
  onChange,
  onClear,
  debounceMs = 300,
  className = '',
  disabled = false,
  autoFocus = false,
}) {
  const [localValue, setLocalValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Sync with external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Handle input change with debounce
  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      onChange?.(newValue);
    }, debounceMs);
  };

  // Handle clear
  const handleClear = () => {
    setLocalValue('');
    onChange?.('');
    onClear?.();
    inputRef.current?.focus();
  };

  // Handle focus
  const handleFocus = () => {
    setIsFocused(true);
  };

  // Handle blur
  const handleBlur = () => {
    setIsFocused(false);
  };

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Auto-focus if requested
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const hasValue = localValue.length > 0;

  return (
    <div className={`admin-search-bar ${isFocused ? 'focused' : ''} ${hasValue ? 'has-value' : ''} ${className}`}>
      <div className="search-bar-container">
        <Search className="search-icon" size={18} />
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder={placeholder}
          value={localValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
        />
        {hasValue && !disabled && (
          <button
            type="button"
            className="clear-button"
            onClick={handleClear}
            aria-label="Effacer la recherche"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
