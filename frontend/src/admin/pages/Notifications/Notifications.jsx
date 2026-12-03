// src/admin/pages/Notifications/Notifications.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, AlertCircle, Info, AlertTriangle,
  ShoppingBag, User, DollarSign, Check,
  Filter, Search, Settings, ExternalLink, Trash2
} from 'lucide-react';
import adminService from '../../../services/adminService';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import './Notifications.css';

const TYPE_OPTIONS = [
  { value: 'all', label: 'Tous les types' },
  { value: 'ORDER', label: 'Commandes' },
  { value: 'SYSTEM', label: 'Alertes système' },
  { value: 'PROMOTION', label: 'Promotions' },
  { value: 'ACCOUNT', label: 'Comptes' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tous les statuts' },
  { value: 'unread', label: 'Non lues' },
  { value: 'read', label: 'Lues' },
];

const typeIcon = {
  ORDER: <ShoppingBag size={16} />,
  SYSTEM: <AlertTriangle size={16} />,
  PROMOTION: <DollarSign size={16} />,
  ACCOUNT: <User size={16} />,
};

const typeColor = {
  ORDER: 'blue',
  SYSTEM: 'red',
  PROMOTION: 'gold',
  ACCOUNT: 'purple',
};

const formatTimestamp = (value) => {
  if (!value) return '';
  try {
    return new Date(value).toLocaleString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return value;
  }
};

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [summary, setSummary] = useState({ total: 0, unread: 0, orderCount: 0, systemCount: 0, promotionCount: 0, accountCount: 0 });
  const [filterType, setFilterType] = useState('all');
  const [filterRead, setFilterRead] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = async () => {
    try {
      setError('');
      setLoading(true);
      const [list, summaryData] = await Promise.all([
        adminService.getAdminNotifications(0, 50),
        adminService.getAdminNotificationSummary(),
      ]);

      setNotifications(list.items || []);
      setSummary(summaryData || { total: 0, unread: 0, orderCount: 0, systemCount: 0, promotionCount: 0, accountCount: 0 });
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAllAsRead = async () => {
    try {
      await adminService.markAllAdminNotificationsAsRead();
      await loadNotifications();
    } catch (err) {
      setError(err.message || 'Impossible de marquer toutes comme lues');
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await adminService.markAdminNotificationAsRead(notificationId);
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === notificationId ? { ...notif, read: true } : notif
        )
      );
    } catch (err) {
      setError(err.message || 'Impossible de marquer comme lue');
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      await markAsRead(notification.id);
    }
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      await adminService.deleteAdminNotification(notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (err) {
      setError(err.message || 'Impossible de supprimer la notification');
    }
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notification.message.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || notification.type === filterType;
      const matchesRead = filterRead === 'all' ||
        (filterRead === 'read' && notification.read) ||
        (filterRead === 'unread' && !notification.read);
      return matchesSearch && matchesType && matchesRead;
    });
  }, [notifications, filterType, filterRead, searchTerm]);

  const cards = [
    { title: 'Total', value: summary.total, icon: <Bell size={20} />, color: 'indigo' },
    { title: 'Non lues', value: summary.unread, icon: <Bell size={20} />, color: 'blue' },
    { title: 'Commandes', value: summary.orderCount, icon: <ShoppingBag size={20} />, color: 'blue' },
    { title: 'Alertes système', value: summary.systemCount, icon: <AlertCircle size={20} />, color: 'red' },
  ];

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div className="notifications-header-left">
          <h1>Notifications</h1>
          <p>Centre de notifications administrateur</p>
        </div>
        <div className="notifications-header-right">
          <button className="btn-outline" onClick={markAllAsRead} disabled={loading}>
            <Check size={16} />
            Tout marquer comme lu
          </button>
          <button className="btn-primary" disabled>
            <Settings size={16} />
            Paramètres
          </button>
        </div>
      </div>

      <div className="notifications-stats">
        {cards.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="stat-value">{stat.value}</p>
              <p className="stat-label">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="notifications-filters">
        <div className="filter-group">
          <Filter size={16} />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="filter-select"
          >
            {TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <Filter size={16} />
          <select
            value={filterRead}
            onChange={(e) => setFilterRead(e.target.value)}
            className="filter-select"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="notifications-list">
        {loading ? (
          <p className="notifications-loading">Chargement des notifications...</p>
        ) : error ? (
          <div className="notifications-error">{error}</div>
        ) : filteredNotifications.length === 0 ? (
          <AdminEmptyState
            icon="bell"
            title="Aucune notification"
            message="Aucune notification administrateur ne correspond aux filtres actuels"
          />
        ) : (
          filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`notification-item ${notification.read ? '' : 'unread'} ${notification.actionUrl ? 'clickable' : ''}`}
              onClick={() => notification.actionUrl && handleNotificationClick(notification)}
              style={{ cursor: notification.actionUrl || !notification.read ? 'pointer' : 'default' }}
            >
              <div className={`notification-icon ${typeColor[notification.type] ?? 'gray'}`}>
                {typeIcon[notification.type] ?? <Info size={16} />}
              </div>
              <div className="notification-content">
                <div className="notification-header">
                  <h4>{notification.title}</h4>
                  <span className="notification-time">{formatTimestamp(notification.createdAt)}</span>
                </div>
                <p className="notification-message">{notification.message}</p>
                {notification.actionUrl && (
                  <div className="notification-action">
                    <button 
                      className="btn-link"
                      onClick={(e) => { e.stopPropagation(); handleNotificationClick(notification); }}
                    >
                      <ExternalLink size={14} className="mr-1" />
                      Voir détails
                    </button>
                  </div>
                )}
              </div>
              <div className="notification-actions" onClick={(e) => e.stopPropagation()}>
                {!notification.read && (
                  <button 
                    className="btn-icon"
                    onClick={() => markAsRead(notification.id)}
                    title="Marquer comme lu"
                  >
                    <Check size={16} />
                  </button>
                )}
                <button
                  className="btn-icon"
                  onClick={() => handleDelete(notification.id)}
                  title="Supprimer"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {!notification.read && <span className="notification-dot" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}