// src/admin/components/shared/AdminExportDropdown.jsx
// Composant réutilisable pour le menu déroulant d'export avec plusieurs formats
import React, { useState, useRef, useEffect } from 'react';
import { Download, ChevronDown, FileText, FileSpreadsheet, FileJson, File } from 'lucide-react';
import './AdminExportDropdown.css';

const AdminExportDropdown = ({
  onExport,
  formats = ['csv', 'excel', 'json', 'pdf'],
  label = 'Exporter',
  className = '',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Fermer le dropdown quand on clique à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const formatOptions = {
    csv: { label: 'CSV', icon: FileText },
    excel: { label: 'Excel', icon: FileSpreadsheet },
    json: { label: 'JSON', icon: FileJson },
    pdf: { label: 'PDF', icon: File },
  };

  const handleExport = (format) => {
    if (onExport) {
      onExport(format);
    }
    setIsOpen(false);
  };

  return (
    <div className={`admin-export-dropdown ${className}`} ref={dropdownRef}>
      <button
        type="button"
        className="admin-header-action btn-export"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Download size={16} className="action-icon" />
        <span>{label}</span>
        <ChevronDown size={14} className={`export-chevron ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="export-menu" role="menu">
          {formats.map((format) => {
            const option = formatOptions[format];
            if (!option) return null;

            const Icon = option.icon;

            return (
              <button
                key={format}
                type="button"
                className="export-menu-item"
                onClick={() => handleExport(format)}
                role="menuitem"
              >
                <Icon size={16} className="export-item-icon" />
                <span className="export-item-label">{option.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminExportDropdown;
