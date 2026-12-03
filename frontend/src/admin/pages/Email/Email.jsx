// src/admin/pages/Email/Email.jsx
import React, { useState } from 'react';
import { 
  Mail, Send, Settings, Check, X, AlertCircle,
  Server, Shield, Key, User, AtSign,
  Eye, EyeOff, RefreshCw, Save, TestTube
} from 'lucide-react';
import './Email.css';

export default function Email() {
  const [showPassword, setShowPassword] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [testStatus, setTestStatus] = useState(null);

  const [config, setConfig] = useState({
    host: 'smtp.gmail.com',
    port: '587',
    secure: true,
    username: 'admin@company.com',
    password: '',
    fromEmail: 'admin@company.com',
    fromName: 'AdminPro',
    encryption: 'TLS',
  });

  const [templates] = useState([
    { id: 1, name: 'Bienvenue', subject: 'Bienvenue sur AdminPro', status: 'Actif', lastModified: '2024-01-15' },
    { id: 2, name: 'Réinitialisation mot de passe', subject: 'Réinitialisez votre mot de passe', status: 'Actif', lastModified: '2024-01-14' },
    { id: 3, name: 'Confirmation commande', subject: 'Confirmation de votre commande', status: 'Inactif', lastModified: '2024-01-13' },
    { id: 4, name: 'Newsletter', subject: 'Votre newsletter mensuelle', status: 'Actif', lastModified: '2024-01-12' },
  ]);

  const handleChange = (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleTest = () => {
    if (testEmail) {
      setTestStatus('loading');
      setTimeout(() => {
        setTestStatus('success');
      }, 2000);
    }
  };

  return (
    <div className="email-page">
      <div className="email-header">
        <div>
          <h1>Configuration email</h1>
          <p>Configurez les paramètres d'envoi d'emails</p>
        </div>
        <div className="email-actions">
          <button className="btn-outline">
            <RefreshCw size={16} />
            Tester la connexion
          </button>
          <button className="btn-primary">
            <Save size={16} />
            Enregistrer
          </button>
        </div>
      </div>

      {/* SMTP Configuration */}
      <div className="email-card">
        <div className="card-header">
          <Server size={20} className="card-icon" />
          <h3>Configuration SMTP</h3>
        </div>
        <div className="card-body">
          <div className="form-grid">
            <div className="form-group">
              <label>Serveur SMTP</label>
              <input
                type="text"
                value={config.host}
                onChange={(e) => handleChange('host', e.target.value)}
                className="email-input"
              />
            </div>
            <div className="form-group">
              <label>Port</label>
              <input
                type="text"
                value={config.port}
                onChange={(e) => handleChange('port', e.target.value)}
                className="email-input"
              />
            </div>
            <div className="form-group">
              <label>Nom d'utilisateur</label>
              <div className="input-wrapper">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  value={config.username}
                  onChange={(e) => handleChange('username', e.target.value)}
                  className="email-input"
                />
              </div>
            </div>
            <div className="form-group">
              <label>Mot de passe</label>
              <div className="input-with-toggle">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={config.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="••••••••"
                  className="email-input"
                />
                <button className="toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Email d'envoi</label>
              <div className="input-wrapper">
                <AtSign size={18} className="input-icon" />
                <input
                  type="email"
                  value={config.fromEmail}
                  onChange={(e) => handleChange('fromEmail', e.target.value)}
                  className="email-input"
                />
              </div>
            </div>
            <div className="form-group">
              <label>Nom d'envoi</label>
              <input
                type="text"
                value={config.fromName}
                onChange={(e) => handleChange('fromName', e.target.value)}
                className="email-input"
              />
            </div>
            <div className="form-group">
              <label>Chiffrement</label>
              <select
                value={config.encryption}
                onChange={(e) => handleChange('encryption', e.target.value)}
                className="email-select"
              >
                <option value="TLS">TLS</option>
                <option value="SSL">SSL</option>
                <option value="STARTTLS">STARTTLS</option>
                <option value="None">Aucun</option>
              </select>
            </div>
            <div className="form-group">
              <label>Connexion sécurisée</label>
              <div className="toggle-group">
                <button
                  className={`toggle-btn ${config.secure ? 'active' : ''}`}
                  onClick={() => handleChange('secure', !config.secure)}
                >
                  {config.secure ? 'Activé' : 'Désactivé'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Email */}
      <div className="email-card">
        <div className="card-header">
          <TestTube size={20} className="card-icon" />
          <h3>Test d'envoi</h3>
        </div>
        <div className="card-body">
          <div className="test-section">
            <div className="test-input">
              <label>Envoyer un email de test à</label>
              <div className="test-row">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="test@example.com"
                  className="email-input"
                />
                <button className="btn-test" onClick={handleTest}>
                  <Send size={16} />
                  Envoyer
                </button>
              </div>
            </div>
            {testStatus === 'loading' && (
              <div className="test-status loading">
                <RefreshCw size={16} className="spin" />
                Envoi en cours...
              </div>
            )}
            {testStatus === 'success' && (
              <div className="test-status success">
                <Check size={16} />
                Email envoyé avec succès !
              </div>
            )}
            {testStatus === 'error' && (
              <div className="test-status error">
                <AlertCircle size={16} />
                Erreur d'envoi. Vérifiez votre configuration.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Templates */}
      <div className="email-card">
        <div className="card-header">
          <Mail size={20} className="card-icon" />
          <h3>Templates d'email</h3>
          <button className="btn-secondary-sm">+ Nouveau template</button>
        </div>
        <div className="card-body">
          <div className="templates-list">
            {templates.map((template) => (
              <div key={template.id} className="template-item">
                <div className="template-info">
                  <Mail size={16} className="template-icon" />
                  <div>
                    <p className="template-name">{template.name}</p>
                    <span className="template-subject">{template.subject}</span>
                  </div>
                </div>
                <div className="template-meta">
                  <span className={`template-status ${template.status === 'Actif' ? 'active' : 'inactive'}`}>
                    {template.status === 'Actif' ? '● Actif' : '○ Inactif'}
                  </span>
                  <span className="template-date">{template.lastModified}</span>
                  <button className="template-edit">Éditer</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .email-page { animation: fadeIn 0.4s ease-out; padding: 0; max-width: 1200px; margin: 0 auto; }
        .email-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; flex-wrap: wrap; gap: 16px; }
        .email-header h1 { font-size: 28px; font-weight: 700; color: #1a1a2e; margin: 0; }
        .email-header p { color: #6c757d; margin: 4px 0 0 0; }
        .email-actions { display: flex; gap: 12px; }

        .btn-outline { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; background: #fff; border: 1.5px solid #e9ecef; border-radius: 12px; color: #495057; font-weight: 500; font-size: 14px; cursor: pointer; transition: all 0.2s ease; }
        .btn-outline:hover { border-color: #f7971e; color: #f7971e; }
        .btn-primary { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; background: linear-gradient(135deg, #f7971e, #ffd200); border: none; border-radius: 12px; color: #1a1a2e; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.3s ease; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(247,151,30,0.3); }
        .btn-secondary-sm { padding: 6px 14px; background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; color: #495057; font-size: 13px; cursor: pointer; transition: all 0.2s ease; }
        .btn-secondary-sm:hover { border-color: #f7971e; color: #f7971e; }

        .email-card { background: #fff; border-radius: 16px; border: 1px solid #e9ecef; padding: 24px; margin-bottom: 24px; transition: all 0.3s ease; }
        .email-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
        .card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
        .card-header .card-icon { color: #f7971e; }
        .card-header h3 { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0; flex: 1; }

        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .form-group { display: flex; flex-direction: column; gap: 4px; }
        .form-group label { font-size: 13px; font-weight: 500; color: #495057; }
        .email-input { padding: 10px 14px; border: 1.5px solid #e9ecef; border-radius: 8px; font-size: 14px; background: #f8f9fa; transition: all 0.2s ease; width: 100%; }
        .email-input:focus { outline: none; border-color: #f7971e; background: #fff; box-shadow: 0 0 0 3px rgba(247,151,30,0.1); }
        .email-select { padding: 10px 14px; border: 1.5px solid #e9ecef; border-radius: 8px; font-size: 14px; background: #f8f9fa; color: #1a1a2e; width: 100%; }
        .input-wrapper { position: relative; }
        .input-wrapper .input-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #adb5bd; }
        .input-wrapper input { padding-left: 40px; }
        .input-with-toggle { position: relative; }
        .input-with-toggle input { padding-right: 44px; }
        .toggle-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #adb5bd; cursor: pointer; }
        .toggle-group .toggle-btn { padding: 6px 16px; background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s ease; }
        .toggle-group .toggle-btn.active { background: #f7971e; color: #fff; border-color: #f7971e; }

        .test-section { display: flex; flex-direction: column; gap: 12px; }
        .test-row { display: flex; gap: 12px; }
        .test-row .email-input { flex: 1; }
        .btn-test { display: inline-flex; align-items: center; gap: 8px; padding: 10px 24px; background: #f7971e; border: none; border-radius: 8px; color: #fff; font-weight: 600; cursor: pointer; transition: all 0.2s ease; }
        .btn-test:hover { background: #e0891e; }
        .test-status { display: flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 8px; font-size: 14px; }
        .test-status.loading { background: rgba(58,123,213,0.1); color: #3a7bd5; }
        .test-status.success { background: rgba(34,197,94,0.1); color: #22c55e; }
        .test-status.error { background: rgba(255,107,107,0.1); color: #ff6b6b; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .templates-list { display: flex; flex-direction: column; gap: 8px; }
        .template-item { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #f8f9fa; border-radius: 10px; flex-wrap: wrap; gap: 8px; }
        .template-info { display: flex; align-items: center; gap: 12px; }
        .template-icon { color: #6c757d; }
        .template-name { margin: 0; font-weight: 500; color: #1a1a2e; }
        .template-subject { font-size: 12px; color: #6c757d; }
        .template-meta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .template-status { font-size: 12px; font-weight: 500; }
        .template-status.active { color: #22c55e; }
        .template-status.inactive { color: #6c757d; }
        .template-date { font-size: 12px; color: #adb5bd; }
        .template-edit { padding: 4px 12px; background: transparent; border: 1px solid #e9ecef; border-radius: 4px; font-size: 12px; color: #495057; cursor: pointer; transition: all 0.2s ease; }
        .template-edit:hover { border-color: #f7971e; color: #f7971e; }

        @media (max-width: 992px) {
          .form-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 768px) {
          .email-header { flex-direction: column; align-items: flex-start; }
          .email-actions { width: 100%; }
          .email-actions button { flex: 1; justify-content: center; }
          .test-row { flex-direction: column; }
          .btn-test { width: 100%; justify-content: center; }
          .template-item { flex-direction: column; align-items: flex-start; }
          .template-meta { width: 100%; }
        }
      `}</style>
    </div>
  );
}