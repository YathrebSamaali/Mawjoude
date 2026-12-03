// src/admin/pages/Dashboard/Dashboard.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, ShoppingBag, DollarSign, Package, Eye, TrendingUp, Store, Clock, AlertCircle, CheckCircle, BarChart3, UserPlus, AlertTriangle, Truck, RotateCcw, Scale, Calendar, Filter } from 'lucide-react';
import adminService from '../../../services/adminService';
import { formatCurrency } from '../../utils/adminFormatters';
import { useAuth } from '../../../shared/hooks/useAuth';
import { API_BASE_URL } from '../../../shared/config/api';
import './Dashboard.css';

export default function Dashboard() {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentVendors, setRecentVendors] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [topVendors, setTopVendors] = useState([]);
  const [revenueChart, setRevenueChart] = useState([]);
  const [evolutionChart, setEvolutionChart] = useState([]);
  const [alerts, setAlerts] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Time period filtering
  const [selectedPeriod, setSelectedPeriod] = useState('30days');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  useEffect(() => {
    if (isAuthenticated('admin')) {
      loadDashboardData();
    }
  }, [isAuthenticated, selectedPeriod, customStartDate, customEndDate]);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    if (isAuthenticated('admin')) {
      const interval = setInterval(() => {
        loadDashboardData();
      }, 60000); // 60 seconds

      return () => clearInterval(interval);
    }
  }, [isAuthenticated, selectedPeriod, customStartDate, customEndDate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Calculate date parameters for custom period
      let startDate = null;
      let endDate = null;
      if (selectedPeriod === 'custom') {
        startDate = customStartDate ? new Date(customStartDate).toISOString() : null;
        endDate = customEndDate ? new Date(customEndDate).toISOString() : null;
      }

      // Use adminService with period filtering
      const metricsData = await adminService.getDashboardStats(selectedPeriod, startDate, endDate);
      setMetrics(metricsData);

      // Fetch recent orders
      const ordersData = await adminService.getRecentOrders(5);
      setRecentOrders(ordersData || []);

      // Fetch recent vendors
      const vendorsData = await adminService.getRecentVendors(5);
      setRecentVendors(vendorsData || []);

      // Fetch recent users
      const usersData = await adminService.getRecentUsers(5);
      setRecentUsers(usersData || []);

      // Fetch top products
      const productsData = await adminService.getTopProducts(5);
      setTopProducts(productsData || []);

      // Fetch top vendors
      const topVendorsData = await adminService.getTopVendors(5);
      setTopVendors(topVendorsData || []);

      // Fetch revenue chart
      const chartData = await adminService.getRevenueChart(6);
      setRevenueChart(chartData || []);

      // Fetch evolution chart with period filtering
      const evolutionData = await adminService.getEvolutionChart(selectedPeriod, startDate, endDate);
      setEvolutionChart(evolutionData || []);

      // Fetch alerts
      const alertsData = await adminService.getAlerts();
      setAlerts(alertsData);

      // Fetch notifications using admin-specific method
      const notificationsData = await adminService.getLatestAdminNotifications(5);
      setNotifications(notificationsData || []);

      // Fetch unread notifications count using admin-specific method
      const summaryData = await adminService.getAdminNotificationSummary();
      setUnreadCount(summaryData?.unread || 0);
    } catch (err) {
      setError(err.message || t('dashboard.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // Export dashboard data as CSV
    if (!metrics) return;
    
    const csvContent = [
      ['Métrique', 'Valeur'],
      ['Chiffre d\'affaires Total', metrics.totalRevenue],
      ['Chiffre d\'affaires Mensuel', metrics.monthlyRevenue],
      ['Commandes Totales', metrics.totalOrders],
      ['Commandes Livrées', metrics.deliveredOrders],
      ['Utilisateurs Totaux', metrics.totalUsers],
      ['Utilisateurs Actifs', metrics.activeUsers],
      ['Vendeurs Approuvés', metrics.approvedVendors],
      ['Vendeurs en Attente', metrics.pendingVendors],
      ['Produits Totaux', metrics.totalProducts],
      ['Produits Actifs', metrics.activeProducts],
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `dashboard_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewReport = () => {
    // Navigate to finance/report page or open report modal
    window.location.href = '/admin/finance';
  };

  const stats = useMemo(() => {
    if (!metrics) return [];

    return [
      {
        title: 'Chiffre d\'affaires',
        value: formatCurrency(metrics.totalRevenue),
        icon: <DollarSign size={20} />,
        color: 'gold',
        subtitle: `Ce mois: ${formatCurrency(metrics.monthlyRevenue)}`,
      },
      {
        title: 'Commissions',
        value: formatCurrency(metrics.totalCommissions || 0),
        icon: <TrendingUp size={20} />,
        color: 'green',
        subtitle: `Ce mois: ${formatCurrency(metrics.monthlyCommissions || 0)}`,
      },
      {
        title: 'Commandes',
        value: metrics.totalOrders.toLocaleString('fr-FR'),
        icon: <ShoppingBag size={20} />,
        color: 'blue',
        subtitle: `${metrics.pendingOrders} en attente, ${metrics.processingOrders} en préparation`,
      },
      {
        title: 'Livraisons',
        value: metrics.deliveredOrders.toLocaleString('fr-FR'),
        icon: <Truck size={20} />,
        color: 'indigo',
        subtitle: `${metrics.activeDeliveries} en cours`,
      },
      {
        title: 'Clients',
        value: (metrics.totalClients || 0).toLocaleString('fr-FR'),
        icon: <Users size={20} />,
        color: 'purple',
        subtitle: `${metrics.activeUsers} actifs`,
      },
      {
        title: 'Vendeurs',
        value: metrics.approvedVendors.toLocaleString('fr-FR'),
        icon: <Store size={20} />,
        color: 'emerald',
        subtitle: `${metrics.pendingVendors} en attente`,
      },
      {
        title: 'Produits',
        value: metrics.totalProducts.toLocaleString('fr-FR'),
        icon: <Package size={20} />,
        color: 'orange',
        subtitle: `${metrics.activeProducts} actifs`,
      },
      {
        title: 'Stock faible',
        value: metrics.lowStockProducts?.toLocaleString('fr-FR') || '0',
        icon: <AlertTriangle size={20} />,
        color: 'amber',
        subtitle: `${metrics.outOfStockProducts || 0} épuisés`,
      },
      {
        title: 'Remboursements',
        value: formatCurrency(metrics.totalRefunds || 0),
        icon: <RotateCcw size={20} />,
        color: 'rose',
        subtitle: `${metrics.totalReturns || 0} retours`,
      },
      {
        title: 'Litiges',
        value: metrics.totalDisputes?.toLocaleString('fr-FR') || '0',
        icon: <Scale size={20} />,
        color: 'red',
        subtitle: 'À traiter',
      },
    ];
  }, [metrics]);

  const vendorStatusStats = useMemo(() => {
    if (!metrics) return [];
    return [
      { label: 'En attente', count: metrics.pendingVendors, color: '#f59e0b', icon: <Clock size={16} /> },
      { label: 'Approuvés', count: metrics.approvedVendors, color: '#10b981', icon: <CheckCircle size={16} /> },
      { label: 'Rejetés', count: metrics.rejectedVendors, color: '#ef4444', icon: <AlertCircle size={16} /> },
      { label: 'Suspendus', count: metrics.suspendedVendors, color: '#6366f1', icon: <AlertCircle size={16} /> },
    ];
  }, [metrics]);

  const getStatusColor = (status) => {
    const colors = {
      'PENDING': '#f59e0b',
      'PROCESSING': '#3b82f6',
      'SHIPPED': '#8b5cf6',
      'DELIVERED': '#10b981',
      'CANCELLED': '#ef4444',
    };
    return colors[status] || '#6b7280';
  };

  const content = useMemo(() => {
    if (loading) return <p className="dashboard-loading">{t('dashboard.loading')}</p>;
    if (error) return <p className="dashboard-error">{error}</p>;
    return (
      <>
        {/* Time Period Filter */}
        <div className="dashboard-period-filter">
          <div className="period-filter-header">
            <Filter size={20} />
            <span>Filtrer par période</span>
          </div>
          <div className="period-buttons">
            {['today', '7days', '30days', '3months', '12months', 'custom'].map((period) => (
              <button
                key={period}
                className={`period-button ${selectedPeriod === period ? 'active' : ''}`}
                onClick={() => setSelectedPeriod(period)}
              >
                {period === 'today' && 'Aujourd\'hui'}
                {period === '7days' && '7 jours'}
                {period === '30days' && '30 jours'}
                {period === '3months' && '3 mois'}
                {period === '12months' && '12 mois'}
                {period === 'custom' && 'Personnalisé'}
              </button>
            ))}
          </div>
          {selectedPeriod === 'custom' && (
            <div className="custom-date-range">
              <div className="date-input">
                <Calendar size={16} />
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  placeholder="Date de début"
                />
              </div>
              <div className="date-input">
                <Calendar size={16} />
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  placeholder="Date de fin"
                />
              </div>
            </div>
          )}
        </div>

        {/* Alerts Section */}
        {alerts && (alerts.lowStockProducts > 0 || alerts.suspendedVendors > 0 || alerts.pendingVendors > 0) && (
          <div className="dashboard-alerts">
            <div key="low-stock" className="alert-item alert-warning">
              <AlertTriangle size={20} />
              <span>{alerts.lowStockProducts} produits en rupture de stock</span>
            </div>
            {alerts.suspendedVendors > 0 && (
              <div key="suspended" className="alert-item alert-danger">
                <AlertCircle size={20} />
                <span>{alerts.suspendedVendors} vendeurs suspendus</span>
              </div>
            )}
            {alerts.pendingVendors > 0 && (
              <div key="pending" className="alert-item alert-info">
                <Clock size={20} />
                <span>{alerts.pendingVendors} demandes vendeurs en attente</span>
              </div>
            )}
          </div>
        )}

        <div className="dashboard-stats">
          {stats.map((stat) => (
            <div key={`${stat.title}-${stat.value}`} className="stat-card">
              <div className="stat-header">
                <div className={`stat-icon ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>
              <p className="stat-value">{stat.value}</p>
              <p className="stat-label">{stat.title}</p>
              <p className="stat-subtitle">{stat.subtitle}</p>
            </div>
          ))}
        </div>

        <div className="dashboard-grid">
          {/* Evolution Chart - Sales and Orders */}
          <div className="dashboard-card dashboard-card-full">
            <h3><BarChart3 size={20} /> Évolution des Ventes et Commandes</h3>
            {evolutionChart.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucune donnée disponible</p>
            ) : (
              <div className="evolution-chart">
                <div className="chart-legend">
                  <div className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: '#3b82f6' }}></div>
                    <span>Chiffre d'affaires</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: '#10b981' }}></div>
                    <span>Commandes</span>
                  </div>
                </div>
                <div className="evolution-bars">
                  {evolutionChart.map((data) => (
                    <div key={`${data.label}-${data.revenue}-${data.orders}`} className="evolution-bar-container">
                      <div className="evolution-bar-group">
                        <div className="evolution-bar revenue-bar" style={{
                          height: `${(data.revenue / Math.max(...evolutionChart.map(d => d.revenue))) * 100}%`,
                          backgroundColor: '#3b82f6'
                        }}>
                          <span className="chart-value">{formatCurrency(data.revenue)}</span>
                        </div>
                        <div className="evolution-bar orders-bar" style={{
                          height: `${(data.orders / Math.max(...evolutionChart.map(d => d.orders))) * 100}%`,
                          backgroundColor: '#10b981'
                        }}>
                          <span className="chart-value">{data.orders}</span>
                        </div>
                      </div>
                      <span className="chart-label">{data.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <h3>Statuts des Vendeurs</h3>
            <div className="vendor-status-grid">
              {vendorStatusStats.map((stat) => (
                <div key={`${stat.label}-${stat.count}`} className="vendor-status-item" style={{ color: stat.color }}>
                  <div className="vendor-label">
                    <span>{stat.icon}</span>
                    <span>{stat.label}</span>
                  </div>
                  <div className="vendor-count">{stat.count}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="dashboard-card">
            <h3>Commandes Récentes</h3>
            {recentOrders.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucune commande récente</p>
            ) : (
              <div className="recent-list">
                {recentOrders.map((order) => (
                  <div key={order.id} className="recent-item">
                    <div className="item-info">
                      <div className="item-title">{order.orderNumber}</div>
                      <div className="item-subtitle">{order.customerName}</div>
                    </div>
                    <div className="item-details">
                      <div className="item-value">{formatCurrency(order.totalAmount)}</div>
                      <div className="item-badge" style={{ backgroundColor: getStatusColor(order.status), color: 'white' }}>
                        {order.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <h3><UserPlus size={20} /> Utilisateurs Récents</h3>
            {recentUsers.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucun utilisateur récent</p>
            ) : (
              <div className="recent-list">
                {recentUsers.map((user) => (
                  <div key={user.id} className="recent-item">
                    <div className="item-info">
                      <div className="item-title">{user.name}</div>
                      <div className="item-subtitle">{user.email}</div>
                    </div>
                    <div className="item-badge" style={{ backgroundColor: '#8b5cf6', color: 'white' }}>
                      {user.role}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <h3>Demandes Vendeurs Récentes</h3>
            {recentVendors.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucune demande récente</p>
            ) : (
              <div className="recent-list">
                {recentVendors.map((vendor) => (
                  <div key={vendor.id} className="recent-item">
                    <div className="item-info">
                      <div className="item-title">{vendor.businessName}</div>
                      <div className="item-subtitle">{vendor.email}</div>
                    </div>
                    <div className="item-badge" style={{ backgroundColor: getStatusColor(vendor.status), color: 'white' }}>
                      {vendor.status}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <h3><TrendingUp size={20} /> Top Produits</h3>
            {topProducts.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucun produit vendu</p>
            ) : (
              <div className="recent-list">
                {topProducts.map((product, index) => (
                  <div key={product.productId} className="recent-item">
                    <div className="item-info">
                      <div className="item-title">#{index + 1} {product.productName}</div>
                      <div className="item-subtitle">{product.totalSold} vendus</div>
                    </div>
                    <div className="item-value">{formatCurrency(product.price)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <h3><Store size={20} /> Top Vendeurs</h3>
            {topVendors.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucun vendeur</p>
            ) : (
              <div className="recent-list">
                {topVendors.map((vendor, index) => (
                  <div key={vendor.id} className="recent-item">
                    <div className="item-info">
                      <div className="item-title">#{index + 1} {vendor.businessName}</div>
                      <div className="item-subtitle">{vendor.totalSales} ventes</div>
                    </div>
                    <div className="item-value">{formatCurrency(vendor.totalRevenue)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <h3><AlertCircle size={20} /> Notifications {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}</h3>
            {notifications.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>Aucune notification</p>
            ) : (
              <div className="recent-list">
                {notifications.map((notification) => (
                  <div key={notification.id} className={`recent-item ${!notification.read ? 'unread' : ''}`}>
                    <div className="item-info">
                      <div className="item-title">{notification.title}</div>
                      <div className="item-subtitle">{notification.message}</div>
                    </div>
                    <div className="item-subtitle" style={{ fontSize: '0.7rem' }}>
                      {new Date(notification.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </>
    );
  }, [error, loading, stats, vendorStatusStats, recentOrders, recentVendors, recentUsers, topProducts, topVendors, revenueChart, evolutionChart, alerts, notifications, unreadCount, selectedPeriod, customStartDate, customEndDate, t]);

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Tableau de bord Admin</h1>
          <p>Vue d'ensemble de la marketplace</p>
        </div>
        <div className="dashboard-actions">
          <button className="btn-outline" onClick={handleExport}>
            <TrendingUp size={16} />
            Exporter
          </button>
          <button className="btn-primary" onClick={handleViewReport}>
            <Eye size={16} />
            Voir le rapport
          </button>
        </div>
      </div>

      {content}
    </div>
  );
}