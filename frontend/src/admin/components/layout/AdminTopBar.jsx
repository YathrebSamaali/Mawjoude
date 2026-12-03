// src/admin/components/layout/AdminTopBar.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search, Bell, User,
  Settings, LogOut, HelpCircle, UserCircle,
  Shield, ChevronDown, Package, Menu, X, XCircle, Globe
} from 'lucide-react';
import './AdminTopBar.css';
import { useAuth } from '../../../shared/hooks/useAuth';
import { useRefresh } from '../../contexts/RefreshContext';
import { adminService } from '../../../services/adminService';

export default function AdminTopBar({ onMobileMenuToggle }) {
  const { user, logout } = useAuth();
  const { isRefreshing, triggerRefresh } = useRefresh();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [latestNotifications, setLatestNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationError, setNotificationError] = useState('');
  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const quickActionsRef = useRef(null);
  const languageRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (languageRef.current && !languageRef.current.contains(event.target)) {
        setShowLanguageMenu(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setShowNotifications(false);
        setShowProfileMenu(false);
        setShowLanguageMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const getNotificationEmoji = (type) => {
    switch (type) {
      case 'ORDER':
        return '🛒';
      case 'SYSTEM':
        return '⚠️';
      case 'PROMOTION':
        return '💰';
      case 'ACCOUNT':
        return '👤';
      default:
        return '🔔';
    }
  };

  const formatNotificationTime = (createdAt) => {
    if (!createdAt) return '';
    try {
      return new Date(createdAt).toLocaleString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
      });
    } catch (error) {
      return createdAt;
    }
  };

  const loadNotifications = async () => {
    try {
      setNotificationError('');
      const [latest, summary] = await Promise.all([
        adminService.getLatestAdminNotifications(5),
        adminService.getAdminNotificationSummary(),
      ]);
      setLatestNotifications(latest);
      setUnreadCount(summary?.unread ?? 0);
    } catch (error) {
      setNotificationError(error.message || 'Impossible de charger les notifications');
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await adminService.markAllAdminNotificationsAsRead();
      await loadNotifications();
    } catch (error) {
      setNotificationError(error.message || 'Impossible de marquer toutes comme lues');
    }
  };

  const profileMenuItems = [
    {
      id: 'profile',
      label: t('profile.myProfile'),
      icon: <UserCircle size={16} />,
      onClick: () => navigate('/admin/settings'),
    },
    {
      id: 'settings',
      label: t('profile.settings'),
      icon: <Settings size={16} />,
      onClick: () => navigate('/admin/settings'),
    },
    {
      id: 'security',
      label: t('profile.security'),
      icon: <Shield size={16} />,
      onClick: () => navigate('/admin/security'),
    },
    {
      id: 'help',
      label: t('profile.helpSupport'),
      icon: <HelpCircle size={16} />,
      onClick: () => navigate('/admin/help'),
    },
    {
      id: 'divider',
      divider: true,
    },
    {
      id: 'logout',
      label: t('profile.logout'),
      icon: <LogOut size={16} />,
      danger: true,
      onClick: async () => {
        await logout('admin');
        navigate('/');
      },
    },
  ];

  const userInitial = user?.name?.[0] || 'A';

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const languageOptions = [
    { code: 'fr', label: t('language.french'), flag: 'https://flagcdn.com/w40/fr.png' },
    { code: 'en', label: t('language.english'), flag: 'https://flagcdn.com/w40/gb.png' },
  ];

  const currentLangFlag = languageOptions.find(opt => opt.code === i18n.language)?.flag || '🇫🇷';

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-left">
        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={onMobileMenuToggle}
          aria-label={t('topbar.menu')}
        >
          <Menu size={20} />
        </button>

        <form className={`admin-search ${searchQuery ? 'has-value' : ''}`} role="search" onSubmit={(e) => e.preventDefault()}>
          <Search size={16} className="search-icon-inside" />
          <input
            ref={searchInputRef}
            type="text"
            className="search-input"
            placeholder={t('topbar.search')}
            value={searchQuery}
            aria-label={t('topbar.search')}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-button"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              aria-label={t('topbar.searchClear')}
            >
              <X size={14} />
            </button>
          )}
        </form>
      </div>

      <div className="admin-topbar-right">
        {/* Language Switch */}
        <div className="admin-language-switch" ref={languageRef}>
          <button
            type="button"
            className="language-btn"
            onClick={() => {
              const newLang = i18n.language === 'fr' ? 'en' : 'fr';
              handleLanguageChange(newLang);
            }}
            aria-label={t('language.changeLanguage')}
            title={i18n.language === 'fr' ? 'Switch to English' : 'Passer en français'}
          >
            <img 
              src={currentLangFlag} 
              alt={i18n.language === 'fr' ? 'French' : 'English'} 
              className="language-flag-img"
            />
          </button>
        </div>

        <div className="admin-notifications" ref={notificationRef}>
          <button
            type="button"
            className="notification-btn"
            onClick={() => {
              const nextState = !showNotifications;
              setShowNotifications(nextState);
              if (nextState) {
                loadNotifications();
              }
            }}
            aria-label={t('topbar.notifications')}
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="notification-dot">{unreadCount}</span>}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <h3>{t('topbar.notifications')}</h3>
                <button
                  type="button"
                  className="mark-all-read"
                  onClick={handleMarkAllRead}
                >
                  {t('topbar.markAllRead')}
                </button>
              </div>

              <div className="notification-list">
                {notificationError && (
                  <div className="notification-error">{notificationError}</div>
                )}
                {!notificationError && latestNotifications.length === 0 && (
                  <div className="notification-empty">
                    {t('topbar.noNotifications') || 'Aucune notification disponible'}
                  </div>
                )}
                {!notificationError && latestNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`notification-item ${notification.read ? '' : 'unread'}`}
                  >
                    <div className="notification-icon-wrapper">
                      <span className="notification-emoji">{getNotificationEmoji(notification.type)}</span>
                    </div>
                    <div className="notification-content">
                      <p className="notification-title">{notification.title}</p>
                      <p className="notification-time">{formatNotificationTime(notification.createdAt)}</p>
                    </div>
                    {!notification.read && <span className="notification-unread-dot" />}
                  </div>
                ))}
              </div>

              <div className="notification-footer">
                <button type="button" className="view-all-btn" onClick={() => navigate('/admin/notifications')}>
                  {t('topbar.viewAll')}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="admin-profile" ref={profileRef}>
          <button
            type="button"
            className="profile-avatar"
            aria-haspopup="true"
            aria-expanded={showProfileMenu}
            onClick={(e) => { e.stopPropagation(); setShowProfileMenu((prev) => !prev); }}
          >
            <img
              src={user?.avatar || user?.avatarUrl || user?.picture || user?.profileImage || user?.image || 
                   `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin')}&background=F97316&color=fff&size=128`}
              alt={user?.name || 'Admin'}
              className="w-full h-full rounded-full object-cover"
              onError={(e) => {
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin')}&background=F97316&color=fff&size=128`;
              }}
            />
          </button>

          {showProfileMenu && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header">
                <div className="profile-dropdown-avatar">
                  <img
                    src={user?.avatar || user?.avatarUrl || user?.picture || user?.profileImage || user?.image || 
                         `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin')}&background=F97316&color=fff&size=128`}
                    alt={user?.name || 'Admin'}
                    className="w-full h-full rounded-full object-cover"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin')}&background=F97316&color=fff&size=128`;
                    }}
                  />
                </div>
                <div className="profile-dropdown-info">
                  <p className="profile-dropdown-name">{user?.name || t('profile.administrator')}</p>
                  <p className="profile-dropdown-email">{user?.email || 'admin@example.com'}</p>
                </div>
              </div>
              <div className="profile-dropdown-divider" />
              {profileMenuItems.map((item) =>
                item.divider ? (
                  <div key="divider" className="profile-dropdown-divider" />
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    className={`profile-dropdown-item ${item.danger ? 'danger' : ''}`}
                    onClick={item.onClick}
                  >
                    <span className="profile-dropdown-icon">{item.icon}</span>
                    {item.label}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}