// src/shared/components/ui/Breadcrumb.jsx
import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Breadcrumb({
  items = [],
  className = '',
  separator = <ChevronRight size={16} />
}) {
  return (
    <nav className={`breadcrumb ${className}`} aria-label="Breadcrumb">
      <ol className="breadcrumb-list">
        <li>
          <Link to="/" className="breadcrumb-link">
            <Home size={16} className="home-icon" />
            <span>Accueil</span>
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const path = item.to || item.path || item.href;
          return (
            <React.Fragment key={index}>
              <li className="flex items-center breadcrumb-separator">
                {separator}
              </li>
              <li>
                {isLast ? (
                  <span className="breadcrumb-current">
                    {item.icon && <span className="mr-1">{item.icon}</span>}
                    {item.label}
                  </span>
                ) : (
                  <Link to={path} className="breadcrumb-link flex items-center gap-1">
                    {item.icon && <span className="mr-1">{item.icon}</span>}
                    {item.label}
                  </Link>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}