// src/admin/components/common/AdminTable.jsx
import React, { memo } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import AdminEmptyState from './AdminEmptyState';
import './AdminEmptyState.css';

const AdminTable = memo(function AdminTable({ 
  columns, 
  data, 
  actions,
  sortField,
  sortDirection,
  onSort,
  emptyMessage = 'Aucune donnée à afficher',
  emptyIcon = 'package',
  onRowClick = null
}) {
  const handleSort = (key) => {
    if (onSort) {
      onSort(key);
    }
  };

  const getColumnKey = (col) => col.key || col.accessor;
  const getColumnLabel = (col) => col.label || col.header;

  return (
    <div className="admin-table-wrapper">
      <div className="admin-table-container">
        <table className="admin-table" role="table" aria-label="Tableau de données">
          <thead>
            <tr role="row">
              {columns.map((col) => {
                const colKey = getColumnKey(col);
                return (
                  <th 
                    key={colKey}
                    onClick={() => col.sortable !== false && handleSort(colKey)}
                    className={col.sortable !== false ? 'sortable' : ''}
                    role="columnheader"
                    scope="col"
                    aria-sort={
                      sortField === colKey 
                        ? sortDirection === 'asc' 
                          ? 'ascending' 
                          : 'descending'
                        : 'none'
                    }
                    tabIndex={col.sortable !== false ? 0 : undefined}
                  >
                    <div className="table-header-content">
                      {getColumnLabel(col)}
                      {col.sortable !== false && sortField === colKey && (
                        <span className="sort-indicator" aria-hidden="true">
                          {sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
              {actions && <th key="actions" role="columnheader" scope="col">Actions</th>}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="text-center" style={{ padding: '0' }}>
                  <AdminEmptyState 
                    icon={emptyIcon}
                    title={emptyMessage}
                    message="Essayez de modifier vos filtres ou d'ajouter de nouvelles données"
                  />
                </td>
              </tr>
            ) : (
              data.map((row, index) => (
                <tr 
                  key={row.id || index}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={onRowClick ? 'clickable' : ''}
                  role="row"
                  tabIndex={onRowClick ? 0 : undefined}
                >
                  {columns.map((col) => {
                    const colKey = getColumnKey(col);
                    return (
                      <td key={colKey} role="cell">
                        {col.render ? col.render(row[colKey], row) : row[colKey]}
                      </td>
                    );
                  })}
                  {actions && (
                    <td className="table-actions" role="cell">
                      {actions.map((action, i) => (
                        <button
                          key={i}
                          onClick={(e) => {
                            e.stopPropagation();
                            action.onClick(row);
                          }}
                          className={`action-btn ${action.className || ''}`}
                          title={action.label}
                          aria-label={action.label}
                        >
                          <span aria-hidden="true">{action.icon}</span>
                        </button>
                      ))}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
});

export default AdminTable;