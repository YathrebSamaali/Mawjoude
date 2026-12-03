// src/admin/pages/Reports/Reports.jsx
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FileText, BarChart3, TrendingUp, Users, ShoppingBag,
  DollarSign, Download, CalendarDays, ChevronDown, RefreshCw,
  Package, Store, Activity, Eye, Filter
} from 'lucide-react';
import { formatCurrency } from '../../utils/adminFormatters';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminError from '../../components/shared/AdminError';
import { useToast } from '../../../shared/contexts/ToastContext';
import { API_BASE_URL } from '../../../shared/config/api';
import './Reports.css';

const periods = [
  { value: 'today', label: "Aujourd'hui" },
  { value: '7days', label: '7 derniers jours' },
  { value: '30days', label: '30 derniers jours' },
  { value: '3months', label: '3 derniers mois' },
  { value: '12months', label: 'Cette année' }
];
const reportTypes = [
  { id: 'sales', label: 'Rapport des ventes', icon: ShoppingBag, description: 'Analyse détaillée des ventes' },
  { id: 'finance', label: 'Rapport financier', icon: DollarSign, description: 'Revenus et commissions' },
  { id: 'products', label: 'Rapport produits', icon: Package, description: 'Performance des produits' },
  { id: 'vendors', label: 'Rapport vendeurs', icon: Store, description: 'Statistiques des vendeurs' },
  { id: 'customers', label: 'Rapport clients', icon: Users, description: 'Comportement des clients' },
  { id: 'inventory', label: 'Rapport stock', icon: Activity, description: 'État des inventaires' }
];

const money = (value) => formatCurrency(Number(value || 0), 'TND');
const dateLabel = (value) => value ? new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function Reports() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState(periods[2].value);
  const [selectedReport, setSelectedReport] = useState(null);
  const [previousStats, setPreviousStats] = useState(null);

  useEffect(() => {
    loadReportsData();
  }, [period]);

  const loadReportsData = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('auth.admin.token');

      const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

      // Use dashboard metrics endpoint
      const response = await fetch(`${API_BASE_URL}/api/admin/dashboard/metrics?period=${period}`, { headers });

      if (!response.ok) {
        throw new Error('Failed to load reports data');
      }

      const data = await response.json();
      if (data.success && data.data) {
        // Store previous stats for trend calculation
        if (stats) {
          setPreviousStats(stats);
        }
        setStats(data.data);
      } else {
        throw new Error('Invalid data format');
      }

    } catch (err) {
      console.error('Erreur de chargement des rapports:', err);
      setError(err.message || 'Erreur de chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const refreshReports = () => {
    toast(t('common.refresh'), 'success');
    loadReportsData();
  };

  const calculateTrend = (current, previous) => {
    if (!previous || previous === 0) return '+0%';
    const change = ((current - previous) / previous) * 100;
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(1)}%`;
  };

  const generateReport = (reportType) => {
    toast(`Génération du rapport ${reportType}...`, 'info');
    setSelectedReport(reportType);
  };

  const downloadReport = (reportType) => {
    toast(`Téléchargement du rapport ${reportType}...`, 'success');
  };

  if (loading) {
    return (
      <div className="reports-page">
        <AdminHeader
          title="Rapports"
          description="Vue d'ensemble des rapports de la marketplace"
          icon={FileText}
          actions={[
            {
              label: t('common.refresh'),
              icon: <RefreshCw size={16} />,
              onClick: refreshReports,
              className: 'btn-export',
            }
          ]}
        />
        <AdminLoading message="Chargement des rapports..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="reports-page">
        <AdminHeader
          title="Rapports"
          description="Vue d'ensemble des rapports de la marketplace"
          icon={FileText}
          actions={[
            {
              label: t('common.refresh'),
              icon: <RefreshCw size={16} />,
              onClick: refreshReports,
              className: 'btn-export',
            }
          ]}
        />
        <AdminError message={error} onRetry={loadReportsData} />
      </div>
    );
  }

  const reportCards = [
    {
      title: 'Rapport des ventes',
      icon: ShoppingBag,
      value: stats?.totalOrders || 0,
      label: 'Commandes totales',
      trend: calculateTrend(stats?.totalOrders || 0, previousStats?.totalOrders || 0),
      color: 'blue'
    },
    {
      title: 'Rapport financier',
      icon: DollarSign,
      value: money(stats?.totalRevenue || 0),
      label: 'Revenus totaux',
      trend: calculateTrend(stats?.totalRevenue || 0, previousStats?.totalRevenue || 0),
      color: 'green'
    },
    {
      title: 'Rapport produits',
      icon: Package,
      value: stats?.totalProducts || 0,
      label: 'Produits actifs',
      trend: calculateTrend(stats?.activeProducts || 0, previousStats?.activeProducts || 0),
      color: 'purple'
    },
    {
      title: 'Rapport vendeurs',
      icon: Store,
      value: stats?.approvedVendors || 0,
      label: 'Vendeurs actifs',
      trend: calculateTrend(stats?.approvedVendors || 0, previousStats?.approvedVendors || 0),
      color: 'orange'
    },
    {
      title: 'Rapport clients',
      icon: Users,
      value: stats?.totalClients || 0,
      label: 'Clients inscrits',
      trend: calculateTrend(stats?.totalClients || 0, previousStats?.totalClients || 0),
      color: 'pink'
    },
    {
      title: 'Rapport stock',
      icon: Activity,
      value: stats?.activeProducts || 0,
      label: 'Produits en stock',
      trend: calculateTrend(stats?.activeProducts || 0, previousStats?.activeProducts || 0),
      color: 'cyan'
    }
  ];

  return (
    <div className="reports-page">
      <AdminHeader
        title="Rapports"
        description="Vue d'ensemble des rapports de la marketplace"
        icon={FileText}
        actions={[
          {
            label: t('common.refresh'),
            icon: <RefreshCw size={16} />,
            onClick: refreshReports,
            className: 'btn-export',
          }
        ]}
      />

      <section className="reports-intro">
        <div>
          <span className="eyebrow">CENTRE DE RAPPORTS</span>
          <h2>Vue d'ensemble des rapports</h2>
          <p>Générez et téléchargez des rapports détaillés sur les ventes, finances, produits et vendeurs.</p>
        </div>
        <div className="period-control">
          <CalendarDays size={16} />
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            {periods.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <ChevronDown size={15} />
        </div>
      </section>

      <div className="reports-grid">
        {reportCards.map((card, index) => (
          <article className={`report-card ${card.color}`} key={index}>
            <div className="report-card-header">
              <div className={`report-icon ${card.color}`}>
                <card.icon size={24} />
              </div>
              <span className={`report-trend ${card.trend.startsWith('+') ? 'positive' : 'negative'}`}>
                <TrendingUp size={14} />
                {card.trend}
              </span>
            </div>
            <p className="report-value">{card.value}</p>
            <p className="report-label">{card.title}</p>
            <p className="report-note">{card.label}</p>
            <div className="report-actions">
              <button 
                className="btn-view"
                onClick={() => generateReport(card.title)}
              >
                <Eye size={14} />
                Voir
              </button>
              <button 
                className="btn-download"
                onClick={() => downloadReport(card.title)}
              >
                <Download size={14} />
                Télécharger
              </button>
            </div>
          </article>
        ))}
      </div>

      <section className="reports-section">
        <div className="section-header">
          <div>
            <span className="eyebrow">TYPES DE RAPPORTS</span>
            <h3>Rapports disponibles</h3>
          </div>
          <div className="section-actions">
            <button className="btn-filter">
              <Filter size={16} />
              Filtrer
            </button>
          </div>
        </div>

        <div className="report-types-grid">
          {reportTypes.map((report) => (
            <div 
              className="report-type-card"
              key={report.id}
              onClick={() => generateReport(report.label)}
            >
              <div className="report-type-icon">
                <report.icon size={28} />
              </div>
              <h4>{report.label}</h4>
              <p>{report.description}</p>
              <button className="btn-generate">
                <BarChart3 size={16} />
                Générer
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="reports-section">
        <div className="section-header">
          <div>
            <span className="eyebrow">HISTORIQUE</span>
            <h3>Rapports récents</h3>
          </div>
        </div>

        <div className="recent-reports">
          <div className="empty-state">
            <FileText size={48} />
            <p>Aucun rapport généré récemment</p>
            <button className="btn-primary" onClick={() => generateReport('Rapport des ventes')}>
              Générer un rapport
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
