// src/admin/components/shared/AdminNotes.jsx
import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function AdminNotes({
  warning = '',
  variant = 'warning', // info, tip, warning, success
  className = '',
  dismissible = false,
}) {
  const [isDismissed, setIsDismissed] = useState(false);

  const variantStyles = {
    info: {
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
      border: '1px solid #bae6fd',
      iconColor: '#0284c7',
    },
    tip: {
      background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
      border: '1px solid #fcd34d',
      iconColor: '#d97706',
    },
    warning: {
      background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
      border: '1px solid #fecaca',
      iconColor: '#dc2626',
    },
    success: {
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
      border: '1px solid #bbf7d0',
      iconColor: '#16a34a',
    },
  };

  const style = variantStyles[variant] || variantStyles.warning;

  if (isDismissed || !warning) return null;

  return (
    <div className={`admin-notes-container ${className}`} style={{ marginBottom: '20px' }}>
      <div
        className="admin-notes-card"
        style={{
          background: style.background,
          border: style.border,
          borderRadius: '12px',
          padding: '14px 16px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
          transition: 'all 0.3s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <div
            className="admin-notes-icon"
            style={{
              flexShrink: 0,
              width: '20px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: style.iconColor,
              marginTop: '1px',
            }}
          >
            <AlertTriangle size={18} strokeWidth={2} />
          </div>
          
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              className="admin-notes-text"
              style={{
                fontSize: '13px',
                color: '#374151',
                lineHeight: '1.6',
                margin: '0',
              }}
            >
              {warning}
            </div>
          </div>

          {dismissible && (
            <div
              className="admin-notes-dismiss"
              style={{
                color: style.iconColor,
                opacity: '0.7',
                transition: 'opacity 0.2s ease',
                cursor: 'pointer',
                padding: '2px',
                flexShrink: 0,
              }}
              onClick={() => setIsDismissed(true)}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '0.7'}
            >
              <X size={16} strokeWidth={2} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}