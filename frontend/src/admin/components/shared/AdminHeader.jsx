// src/admin/components/common/AdminHeader.jsx
// Composant de header standardisé pour toutes les pages admin

import React, { isValidElement, cloneElement } from 'react';

export default function AdminHeader({
  title,
  description,
  icon: Icon,
  actions = [],
  className = '',
}) {
  return (
    <div className={`admin-header ${className}`}>
      <div className="admin-header-left">
        <div className="admin-title-row">
          {Icon && (
            <div className="admin-title-icon" aria-hidden="true">
              <Icon size={22} />
            </div>
          )}
          <div>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
        </div>
      </div>
      {actions.length > 0 && (
        <div className="admin-header-right">
          {actions.map((action, index) => {
            // Si c'est un composant React (pas un objet action), le rendre directement
            if (isValidElement(action)) {
              return cloneElement(action, { key: index });
            }

            // Sinon, c'est un objet action standard
            const actionClassName = (action.className || '')
              .replace(/\bbtn-outline\b/g, 'btn-export')
              .trim();

            return (
              <button
                key={index}
                type="button"
                className={`admin-header-action ${actionClassName}`.trim()}
                onClick={action.onClick}
                disabled={action.disabled}
                aria-label={action.ariaLabel || action.label}
              >
                {action.icon && <span className="action-icon">{action.icon}</span>}
                {action.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
