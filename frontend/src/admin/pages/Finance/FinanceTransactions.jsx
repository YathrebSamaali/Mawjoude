// src/admin/pages/Finance/FinanceTransactions.jsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, ArrowDownLeft, Search, Filter, Download, Calendar, ChevronDown, RefreshCw } from 'lucide-react';
import { exportToCSV, downloadExcel } from '../../utils/tableActions';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminExportDropdown from '../../components/shared/AdminExportDropdown';
import { useToast } from '../../../shared/contexts/ToastContext';
import './Finance.css';

export default function FinanceTransactions() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      // Placeholder data - replace with actual API call
      const mockTransactions = [
        { id: 1, type: 'in', description: 'Commande #1234', amount: 125.50, date: '2024-01-15T10:30:00', status: 'completed' },
        { id: 2, type: 'out', description: 'Remboursement #1233', amount: -45.00, date: '2024-01-15T09:15:00', status: 'completed' },
        { id: 3, type: 'in', description: 'Commande #1232', amount: 234.80, date: '2024-01-14T16:45:00', status: 'completed' },
        { id: 4, type: 'in', description: 'Commande #1231', amount: 89.90, date: '2024-01-14T14:20:00', status: 'pending' },
        { id: 5, type: 'out', description: 'Frais plateforme', amount: -12.50, date: '2024-01-14T12:00:00', status: 'completed' },
        { id: 6, type: 'in', description: 'Commande #1230', amount: 156.30, date: '2024-01-13T18:30:00', status: 'completed' },
        { id: 7, type: 'out', description: 'Remboursement #1229', amount: -78.00, date: '2024-01-13T15:45:00', status: 'completed' },
        { id: 8, type: 'in', description: 'Commande #1228', amount: 312.40, date: '2024-01-13T11:20:00', status: 'failed' }
      ];
      setTransactions(mockTransactions);
    } catch (err) {
      console.error('Erreur de chargement des transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || 
      (filterType === 'in' && transaction.type === 'in') ||
      (filterType === 'out' && transaction.type === 'out');
    return matchesSearch && matchesType;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return { bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981' };
      case 'pending': return { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' };
      case 'failed': return { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' };
      default: return { bg: 'rgba(107, 114, 128, 0.1)', color: '#6b7280' };
    }
  };

  const handleExport = (format) => {
    const rows = filteredTransactions.map((transaction) => ({
      type: transaction.type === 'in' ? 'Entrée' : 'Sortie',
      description: transaction.description,
      amount: transaction.amount,
      date: formatDate(transaction.date),
      status: transaction.status === 'completed' ? 'Complétée' : 
             transaction.status === 'pending' ? 'En attente' : 'Échouée',
    }));

    const headers = [
      { key: 'type', label: 'Type' },
      { key: 'description', label: 'Description' },
      { key: 'amount', label: 'Montant' },
      { key: 'date', label: 'Date' },
      { key: 'status', label: 'Statut' },
    ];

    if (format === 'csv') {
      exportToCSV(rows, 'transactions', headers);
      toast('Export réussi', 'success');
    } else if (format === 'excel') {
      downloadExcel('transactions', rows, headers, 'Transactions');
      toast('Export réussi', 'success');
    } else if (format === 'json') {
      const { downloadJson } = require('../../utils/tableActions');
      downloadJson('transactions.json', rows);
      toast('Export réussi', 'success');
    } else if (format === 'pdf') {
      const content = `
        <html>
          <head><meta charset="utf-8" /><title>Transactions</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #1a1a2e; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border: 1px solid #e9ecef; padding: 8px; text-align: left; font-size: 12px; }
            th { background: #f8f9fa; }
          </style>
          </head>
          <body>
            <h2>Transactions</h2>
            <table>
              <thead><tr>${headers.map((header) => `<th>${header.label}</th>`).join('')}</tr></thead>
              <tbody>${rows.map((row) => `<tr>${headers.map((header) => `<td>${row[header.key] ?? ''}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
          </body>
        </html>
      `;
      const printWindow = window.open('', '_blank', 'width=900,height=700');
      if (printWindow) {
        printWindow.document.write(content);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => printWindow.print(), 250);
      }
      toast('Export PDF prêt', 'success');
    }
  };

  const refreshTransactions = () => {
    loadTransactions();
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-loading-spinner" />
        <p>Chargement des transactions...</p>
      </div>
    );
  }

  return (
    <div className="finance-page">
      <div className="admin-header">
        <div className="admin-header-left">
          <div className="admin-title-icon">
            <ArrowUpRight size={24} />
          </div>
          <div>
            <h1>Transactions</h1>
            <p>Historique des transactions financières</p>
          </div>
        </div>
        <div className="admin-header-right">
          <button className="admin-header-action btn-export">
            <Download size={16} />
            Exporter
          </button>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="toolbar-left">
          <div className="search-wrapper">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Rechercher une transaction..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="filter-dropdown">
            <button className="filter-toggle">
              <Filter size={16} />
              Filtres
              <ChevronDown size={14} />
            </button>
            <div className="filter-menu">
              <button 
                className={`filter-option ${filterType === 'all' ? 'active' : ''}`}
                onClick={() => setFilterType('all')}
              >
                Toutes
              </button>
              <button 
                className={`filter-option ${filterType === 'in' ? 'active' : ''}`}
                onClick={() => setFilterType('in')}
              >
                Entrées
              </button>
              <button 
                className={`filter-option ${filterType === 'out' ? 'active' : ''}`}
                onClick={() => setFilterType('out')}
              >
                Sorties
              </button>
            </div>
          </div>
        </div>
        
        <div className="toolbar-right">
          <button className="date-filter">
            <Calendar size={16} />
            Cette semaine
            <ChevronDown size={14} />
          </button>
        </div>
      </div>

      <div className="admin-table-card">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Description</th>
                <th>Montant</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
                    Aucune transaction trouvée
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction) => {
                  const statusStyle = getStatusColor(transaction.status);
                  return (
                    <tr key={transaction.id}>
                      <td>
                        <div className={`transaction-type-icon ${transaction.type}`}>
                          {transaction.type === 'in' ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: '500' }}>{transaction.description}</span>
                      </td>
                      <td>
                        <span className={`transaction-amount ${transaction.type}`}>
                          {transaction.amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                        </span>
                      </td>
                      <td style={{ color: '#6b7280', fontSize: '13px' }}>
                        {formatDate(transaction.date)}
                      </td>
                      <td>
                        <span 
                          className="status-badge"
                          style={{ background: statusStyle.bg, color: statusStyle.color }}
                        >
                          {transaction.status === 'completed' ? 'Complétée' : 
                           transaction.status === 'pending' ? 'En attente' : 'Échouée'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
