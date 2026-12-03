// src/admin/components/layout/AdminSidebar.jsx
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, ShoppingBag, Package, Tag, Ticket,
  Users, ShieldCheck, Store, UserCheck, DollarSign, Activity,
  Settings, LifeBuoy, Bell, Crown, ChevronDown, ChevronRight,
  Truck, Warehouse, Building2, RotateCcw, Scale, FileText
} from 'lucide-react';
import './AdminSidebar.css';
import { useVendorCount } from '../../contexts/VendorCountContext';

const menuSections = [
  {
    id: 'overview',
    titleKey: 'sidebar.overview',
    icon: LayoutDashboard,
    items: [
      { id: 'dashboard', labelKey: 'sidebar.dashboard', icon: LayoutDashboard, to: '/admin/dashboard' },
      { id: 'reports-overview', labelKey: 'sidebar.reportsOverview', icon: FileText, to: '/admin/reports' },
    ]
  },
  {
    id: 'users',
    titleKey: 'sidebar.users',
    icon: Users,
    items: [
      { id: 'customers', labelKey: 'sidebar.customers', icon: Users, to: '/admin/users/customers' },
      { id: 'vendor-management', labelKey: 'sidebar.vendorManagement', icon: Store, to: '/admin/vendors/management' },
      { id: 'vendor-requests', labelKey: 'sidebar.vendorRequests', icon: UserCheck, to: '/admin/vendors/requests' },
    ]
  },
  {
    id: 'catalog',
    titleKey: 'sidebar.catalog',
    icon: Package,
    items: [
      { id: 'products', labelKey: 'sidebar.products', icon: Package, to: '/admin/catalog/products' },
      { id: 'categories', labelKey: 'sidebar.categories', icon: Tag, to: '/admin/catalog/categories' },
      { id: 'coupons', labelKey: 'sidebar.coupons', icon: Ticket, to: '/admin/catalog/coupons' },
    ]
  },
  {
    id: 'orders',
    titleKey: 'sidebar.orders',
    icon: ShoppingBag,
    items: [
      { id: 'orders-supervision', labelKey: 'sidebar.ordersSupervision', icon: ShoppingBag, to: '/admin/orders' },
    ]
  },
  {
    id: 'finance',
    titleKey: 'sidebar.finance',
    icon: DollarSign,
    items: [
      { id: 'finance-overview', labelKey: 'sidebar.financeOverview', icon: DollarSign, to: '/admin/finance' },
      { id: 'transactions', labelKey: 'sidebar.transactions', icon: Activity, to: '/admin/finance/transactions' },
    ]
  },
  {
    id: 'logistics',
    titleKey: 'sidebar.logistics',
    icon: Truck,
    items: [
      { id: 'deliveries', labelKey: 'sidebar.deliveries', icon: Truck, to: '/admin/deliveries' },
      { id: 'hub', labelKey: 'sidebar.hub', icon: Warehouse, to: '/admin/hub' },
      { id: 'delivery-companies', labelKey: 'sidebar.deliveryCompanies', icon: Building2, to: '/admin/delivery-companies' },
    ]
  },
  {
    id: 'commerce-support',
    titleKey: 'sidebar.operations',
    icon: LifeBuoy,
    items: [
      { id: 'returns', labelKey: 'sidebar.returns', icon: RotateCcw, to: '/admin/returns' },
      { id: 'disputes', labelKey: 'sidebar.disputes', icon: Scale, to: '/admin/disputes' },
    ]
  },
  {
    id: 'administration',
    titleKey: 'sidebar.administration',
    icon: Settings,
    items: [
      { id: 'notifications', labelKey: 'sidebar.notifications', icon: Bell, to: '/admin/notifications' },
      { id: 'settings', labelKey: 'sidebar.settings', icon: Settings, to: '/admin/settings' },
      { id: 'support', labelKey: 'sidebar.support', icon: LifeBuoy, to: '/admin/support' },
    ]
  }
];

export default function AdminSidebar({ onMobileClose }) {
  const { t } = useTranslation();
  const location = useLocation();
  const { pendingVendorCount } = useVendorCount();
  const [expanded, setExpanded] = React.useState(() => {
    const initial = {};
    menuSections.forEach((section) => {
      const isActive = section.items.some((item) => location.pathname === item.to);
      initial[section.id] = isActive;
    });
    return initial;
  });

  const toggleSection = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNavClick = () => {
    if (onMobileClose && window.innerWidth < 768) {
      onMobileClose();
    }
  };

  const isSectionActive = (section) => section.items.some((item) => location.pathname === item.to);

  return (
    <div className="admin-sidebar">
      <div className="sidebar-logo">
        <img src="/assets/images/logo.png" alt="Mawjoud" className="logo-image" />
      </div>

      <nav className="sidebar-nav">
        {menuSections.map((section) => {
          const isExpanded = expanded[section.id];
          const isActive = isSectionActive(section);

          return (
            <div key={section.id} className="nav-group">
              <button
                className={`nav-group-header ${isActive ? 'active' : ''}`}
                onClick={() => toggleSection(section.id)}
              >
                <span className="group-title">
                  <span className="group-icon">
                    <section.icon size={16} />
                  </span>
                  {t(section.titleKey)}
                </span>
                {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>

              <div className={`nav-items ${isExpanded ? 'open' : ''}`}>
                {section.items.map((item) => {
                  const isItemActive = location.pathname === item.to;
                  const showBadge = item.id === 'vendor-requests' && pendingVendorCount > 0;
                  return (
                    <NavLink
                      key={item.id}
                      to={item.to}
                      onClick={handleNavClick}
                      className={`nav-item ${isItemActive ? 'active' : ''}`}
                    >
                      <span className="nav-item-icon">
                        <item.icon size={16} />
                      </span>
                      <span className="nav-item-label">{t(item.labelKey)}</span>
                      {showBadge && (
                        <span className="nav-item-badge">
                          {pendingVendorCount}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </div>
  );
}