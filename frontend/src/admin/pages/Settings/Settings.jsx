// src/admin/pages/Settings/Settings.jsx
import React, { useState } from 'react';
import {
  Settings, Truck, Percent, Bell, Save, RefreshCw, AlertCircle,
  Check, Trash2, LogOut
} from 'lucide-react';
import './Settings.css';

export default function AdminSettings() {
  const [settingsData, setSettingsData] = useState({
    siteName: 'Mawjoud',
    siteDescription: 'Plateforme de commerce local',
    maintenanceMode: false,
    darkMode: false,
    language: 'fr',
    timezone: 'Europe/Paris',
    dateFormat: 'DD/MM/YYYY',

    deliveryFee: '7',
    freeShippingThreshold: '150',
    deliveryLeadTime: '48',
    deliveryZones: 'Tunis, Sfax, Sousse',

    commissionRate: '10',
    minimumPayout: '5',
    payoutSchedule: 'weekly',

    promotionDiscountCap: '35',
    promotionAutoApply: true,
    promotionMinimumBasket: '50',

    orderNotifications: true,
    lowStockNotifications: true,
    deliveryNotifications: true,
    marketingNotifications: true,
  });

  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  const handleToggle = (key) => {
    setSettingsData(prev => ({ ...prev, [key]: !prev[key] }));
    setSaved(false);
  };

  const handleChange = (key, value) => {
    setSettingsData(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const tabs = [
    { id: 'general', label: 'Général', icon: <Settings size={18} /> },
    { id: 'delivery', label: 'Livraison', icon: <Truck size={18} /> },
    { id: 'commissions', label: 'Commissions', icon: <Percent size={18} /> },
    { id: 'promotions', label: 'Promotions', icon: <Percent size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
  ];

  const renderSectionHeader = (title, description) => (
    <div className="settings-section-header">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="settings-section">
            {renderSectionHeader('Informations générales', 'Configurez les paramètres de base de Mawjoude')}
            <div className="settings-fields">
              <div className="settings-field">
                <label>Nom du site</label>
                <input
                  type="text"
                  value={settingsData.siteName}
                  onChange={(e) => handleChange('siteName', e.target.value)}
                  className="settings-input"
                />
              </div>
              <div className="settings-field">
                <label>Description</label>
                <input
                  type="text"
                  value={settingsData.siteDescription}
                  onChange={(e) => handleChange('siteDescription', e.target.value)}
                  className="settings-input"
                />
              </div>
              <div className="settings-field">
                <label>Langue</label>
                <select
                  value={settingsData.language}
                  onChange={(e) => handleChange('language', e.target.value)}
                  className="settings-select"
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="de">Deutsch</option>
                </select>
              </div>
              <div className="settings-field">
                <label>Fuseau horaire</label>
                <select
                  value={settingsData.timezone}
                  onChange={(e) => handleChange('timezone', e.target.value)}
                  className="settings-select"
                >
                  <option value="Europe/Paris">Europe/Paris</option>
                  <option value="Europe/London">Europe/London</option>
                  <option value="America/New_York">America/New_York</option>
                </select>
              </div>
              <div className="settings-field">
                <label>Format de date</label>
                <select
                  value={settingsData.dateFormat}
                  onChange={(e) => handleChange('dateFormat', e.target.value)}
                  className="settings-select"
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </div>
            <div className="settings-toggles">
              <div className="settings-toggle">
                <div className="settings-toggle-label">
                  <span>Mode maintenance</span>
                  <small>Activer le mode maintenance du site</small>
                </div>
                <button
                  onClick={() => handleToggle('maintenanceMode')}
                  className={`toggle-switch ${settingsData.maintenanceMode ? 'active' : ''}`}
                >
                  <span className="toggle-slider" />
                </button>
              </div>
              <div className="settings-toggle">
                <div className="settings-toggle-label">
                  <span>Mode sombre</span>
                  <small>Activer le thème sombre</small>
                </div>
                <button
                  onClick={() => handleToggle('darkMode')}
                  className={`toggle-switch ${settingsData.darkMode ? 'active' : ''}`}
                >
                  <span className="toggle-slider" />
                </button>
              </div>
            </div>
          </div>
        );

      case 'delivery':
        return (
          <div className="settings-section">
            {renderSectionHeader('Règles de livraison', 'Configurez la tarification et les zones de livraison')}
            <div className="settings-fields">
              <div className="settings-field">
                <label>Frais de livraison</label>
                <input
                  type="number"
                  value={settingsData.deliveryFee}
                  onChange={(e) => handleChange('deliveryFee', e.target.value)}
                  className="settings-input"
                />
              </div>
              <div className="settings-field">
                <label>Seuil de livraison gratuite</label>
                <input
                  type="number"
                  value={settingsData.freeShippingThreshold}
                  onChange={(e) => handleChange('freeShippingThreshold', e.target.value)}
                  className="settings-input"
                />
              </div>
              <div className="settings-field">
                <label>Délai moyen de livraison</label>
                <select
                  value={settingsData.deliveryLeadTime}
                  onChange={(e) => handleChange('deliveryLeadTime', e.target.value)}
                  className="settings-select"
                >
                  <option value="24">24 heures</option>
                  <option value="48">48 heures</option>
                  <option value="72">72 heures</option>
                  <option value="120">5 jours</option>
                </select>
              </div>
              <div className="settings-field">
                <label>Zones de livraison</label>
                <input
                  type="text"
                  value={settingsData.deliveryZones}
                  onChange={(e) => handleChange('deliveryZones', e.target.value)}
                  className="settings-input"
                />
              </div>
            </div>
          </div>
        );

      case 'commissions':
        return (
          <div className="settings-section">
            {renderSectionHeader('Configuration des commissions', 'Gérez le taux de commission et les paiements')} 
            <div className="settings-fields">
              <div className="settings-field">
                <label>Taux de commission globale</label>
                <input
                  type="number"
                  value={settingsData.commissionRate}
                  onChange={(e) => handleChange('commissionRate', e.target.value)}
                  className="settings-input"
                />
              </div>
              <div className="settings-field">
                <label>Montant minimum de paiement</label>
                <input
                  type="number"
                  value={settingsData.minimumPayout}
                  onChange={(e) => handleChange('minimumPayout', e.target.value)}
                  className="settings-input"
                />
              </div>
              <div className="settings-field">
                <label>Calendrier de paiement</label>
                <select
                  value={settingsData.payoutSchedule}
                  onChange={(e) => handleChange('payoutSchedule', e.target.value)}
                  className="settings-select"
                >
                  <option value="daily">Quotidien</option>
                  <option value="weekly">Hebdomadaire</option>
                  <option value="monthly">Mensuel</option>
                </select>
              </div>
            </div>
          </div>
        );

      case 'promotions':
        return (
          <div className="settings-section">
            {renderSectionHeader('Paramètres des promotions', 'Définissez la stratégie de remise et les règles promotionnelles')}
            <div className="settings-fields">
              <div className="settings-field">
                <label>Plafond de remise</label>
                <input
                  type="number"
                  value={settingsData.promotionDiscountCap}
                  onChange={(e) => handleChange('promotionDiscountCap', e.target.value)}
                  className="settings-input"
                />
              </div>
              <div className="settings-field">
                <label>Panier minimum pour promotion</label>
                <input
                  type="number"
                  value={settingsData.promotionMinimumBasket}
                  onChange={(e) => handleChange('promotionMinimumBasket', e.target.value)}
                  className="settings-input"
                />
              </div>
            </div>
            <div className="settings-toggles">
              <div className="settings-toggle">
                <div className="settings-toggle-label">
                  <span>Application automatique des promotions</span>
                  <small>Appliquer les offres quand les conditions sont remplies</small>
                </div>
                <button
                  onClick={() => handleToggle('promotionAutoApply')}
                  className={`toggle-switch ${settingsData.promotionAutoApply ? 'active' : ''}`}
                >
                  <span className="toggle-slider" />
                </button>
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="settings-section">
            {renderSectionHeader('Paramètres liés aux notifications', 'Configurez les canaux et les alertes liées à Mawjoud')}
            <div className="settings-toggles">
              <div className="settings-toggle">
                <div className="settings-toggle-label">
                  <span>Notifications de commandes</span>
                  <small>Alertes sur les nouvelles commandes et mises à jour</small>
                </div>
                <button
                  onClick={() => handleToggle('orderNotifications')}
                  className={`toggle-switch ${settingsData.orderNotifications ? 'active' : ''}`}
                >
                  <span className="toggle-slider" />
                </button>
              </div>
              <div className="settings-toggle">
                <div className="settings-toggle-label">
                  <span>Alertes stock</span>
                  <small>Notifications pour les stocks critiques</small>
                </div>
                <button
                  onClick={() => handleToggle('lowStockNotifications')}
                  className={`toggle-switch ${settingsData.lowStockNotifications ? 'active' : ''}`}
                >
                  <span className="toggle-slider" />
                </button>
              </div>
              <div className="settings-toggle">
                <div className="settings-toggle-label">
                  <span>Notifications livraison</span>
                  <small>Messages sur le suivi et les livraisons</small>
                </div>
                <button
                  onClick={() => handleToggle('deliveryNotifications')}
                  className={`toggle-switch ${settingsData.deliveryNotifications ? 'active' : ''}`}
                >
                  <span className="toggle-slider" />
                </button>
              </div>
              <div className="settings-toggle">
                <div className="settings-toggle-label">
                  <span>Notifications marketing</span>
                  <small>Campagnes, promotions et communications</small>
                </div>
                <button
                  onClick={() => handleToggle('marketingNotifications')}
                  className={`toggle-switch ${settingsData.marketingNotifications ? 'active' : ''}`}
                >
                  <span className="toggle-slider" />
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div className="settings-header-left">
          <h1>Paramètres</h1>
          <p>Configurez votre compte et les paramètres globaux</p>
        </div>
        <div className="settings-header-right">
          <button className="btn-outline" onClick={() => window.location.reload()}>
            <RefreshCw size={16} />
            Réinitialiser
          </button>
          <button className="btn-primary" onClick={handleSave}>
            <Save size={16} />
            Enregistrer
          </button>
          {saved && (
            <span className="save-success">
              <Check size={16} />
              Enregistré !
            </span>
          )}
        </div>
      </div>

      <div className="settings-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="settings-content">
        {renderContent()}

        <div className="settings-danger">
          <div className="danger-card">
            <div className="danger-zone">
              <AlertCircle size={24} className="danger-icon" />
              <div className="danger-info">
                <h3>Zone de danger</h3>
                <p>Ces actions sont irréversibles</p>
              </div>
              <div className="danger-actions">
                <button className="btn-danger">
                  <Trash2 size={16} />
                  Supprimer toutes les données
                </button>
                <button className="btn-danger-outline">
                  <LogOut size={16} />
                  Déconnecter tous les utilisateurs
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}