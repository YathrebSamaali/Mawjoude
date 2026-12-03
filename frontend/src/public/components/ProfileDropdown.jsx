// src/public/components/ProfileDropdown.jsx
import React, { useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/hooks/useAuth';
import Avatar from '../../shared/components/ui/Avatar';
import {
  User, Package, Heart, BadgePercent,
  LogOut, MapPin, ChevronDown
} from 'lucide-react';
import './ProfileDropdown.css';

export default function ProfileDropdown({ isOpen, onClose, onLogout }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  const handleLogout = async () => {
    await onLogout();
    onClose();
  };

  const menuItems = [
    {
      icon: User,
      label: 'Mon profil',
      path: '/user/profile',
    },
    {
      icon: Package,
      label: 'Mes commandes',
      path: '/user/orders',
    },
    {
      icon: Heart,
      label: 'Ma liste de souhaits',
      path: '/user/wishlist',
    },
    {
      icon: BadgePercent,
      label: 'Mes coupons',
      path: '/user/coupons',
    },
    {
      icon: MapPin,
      label: 'Adresses',
      path: '/user/addresses',
    },
  ];

  const getDisplayName = () => {
    if (user?.name) return user.name;
    const firstName = user?.firstName || user?.first_name || '';
    const lastName = user?.lastName || user?.last_name || '';
    return [firstName, lastName].filter(Boolean).join(' ') || 'Utilisateur';
  };

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return parts[0].charAt(0) + parts[1].charAt(0);
    }
    return name.substring(0, 2).toUpperCase();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="profile-dropdown"
    >
      {/* User Info Header */}
      <div className="profile-dropdown-header">
        <div className="profile-dropdown-avatar">
          <img
            src={user?.avatar || user?.avatarUrl || user?.picture || user?.profileImage || user?.image || 
                 `https://ui-avatars.com/api/?name=${encodeURIComponent(getDisplayName())}&background=4A90D9&color=fff&size=128`}
            alt={getDisplayName()}
            className="w-full h-full rounded-full object-cover"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(getDisplayName())}&background=4A90D9&color=fff&size=128`;
            }}
          />
        </div>
        <div className="profile-dropdown-info">
          <p className="profile-dropdown-name">{getDisplayName()}</p>
          <p className="profile-dropdown-email">{user?.email || 'email@example.com'}</p>
        </div>
      </div>

      <div className="profile-dropdown-divider" />

      {/* Menu Items */}
      {menuItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={onClose}
            className="profile-dropdown-item"
          >
            <span className="profile-dropdown-icon"><Icon size={18} /></span>
            {item.label}
          </Link>
        );
      })}

      <div className="profile-dropdown-divider" />

      {/* Logout Button */}
      <button
        type="button"
        onClick={handleLogout}
        className="profile-dropdown-item danger"
      >
        <span className="profile-dropdown-icon"><LogOut size={18} /></span>
        Déconnexion
      </button>
    </div>
  );
}
