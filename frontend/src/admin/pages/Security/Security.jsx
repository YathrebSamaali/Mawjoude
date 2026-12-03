// src/admin/pages/Security/Security.jsx
import React, { useState } from 'react';
import { 
  Shield, Key, Lock, Check, X, Clock,
  Eye, EyeOff, AlertCircle, LogOut, Activity
} from 'lucide-react';
import './Security.css';

export default function Security() {
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [sessionData, setSessionData] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const [sessions] = useState([
    { id: 1, device: 'Chrome - Windows', ip: '192.168.1.1', location: 'Paris, France', lastActive: '2024-01-15 14:30', current: true },
    { id: 2, device: 'Safari - iPhone', ip: '192.168.1.2', location: 'Lyon, France', lastActive: '2024-01-14 10:20', current: false },
    { id: 3, device: 'Firefox - Ubuntu', ip: '192.168.1.3', location: 'Marseille, France', lastActive: '2024-01-13 08:15', current: false },
  ]);

  const [loginHistory] = useState([
    { date: '2024-01-15 14:30', ip: '192.168.1.1', location: 'Paris, France', device: 'Chrome - Windows', success: true },
    { date: '2024-01-14 10:20', ip: '192.168.1.2', location: 'Lyon, France', device: 'Safari - iPhone', success: true },
    { date: '2024-01-13 08:15', ip: '192.168.1.3', location: 'Marseille, France', device: 'Firefox - Ubuntu', success: false },
    { date: '2024-01-12 16:45', ip: '192.168.1.4', location: 'Bordeaux, France', device: 'Edge - Windows', success: true },
  ]);

  const securityStats = [
    { title: 'Sessions actives', value: '3', icon: <Activity size={20} />, color: 'blue' },
    { title: 'Tentatives échouées', value: '1', icon: <AlertCircle size={20} />, color: 'red' },
    { title: 'Dernière connexion', value: '2024-01-15', icon: <Clock size={20} />, color: 'emerald' },
    { title: '2FA activé', value: twoFactorEnabled ? 'Oui' : 'Non', icon: <Shield size={20} />, color: twoFactorEnabled ? 'emerald' : 'gray' },
  ];

  return (
    <div className="security-page">
      <div className="security-header">
        <div>
          <h1>Sécurité</h1>
          <p>Gérez la sécurité de votre compte et de la plateforme</p>
        </div>
      </div>

      {/* Stats */}
      <div className="security-stats">
        {securityStats.map((stat, index) => (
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

      {/* Security Grid */}
      <div className="security-grid">
        {/* Change Password */}
        <div className="security-card">
          <div className="card-header">
            <Key size={20} className="card-icon" />
            <h3>Changer le mot de passe</h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label>Mot de passe actuel</label>
              <div className="input-with-toggle">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={sessionData.current}
                  onChange={(e) => setSessionData({...sessionData, current: e.target.value})}
                  placeholder="••••••••"
                  className="security-input"
                />
                <button className="toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Nouveau mot de passe</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={sessionData.new}
                  onChange={(e) => setSessionData({...sessionData, new: e.target.value})}
                  placeholder="••••••••"
                  className="security-input"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Confirmer le mot de passe</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={sessionData.confirm}
                  onChange={(e) => setSessionData({...sessionData, confirm: e.target.value})}
                  placeholder="••••••••"
                  className="security-input"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button className="btn-primary">
              <Key size={16} />
              Changer le mot de passe
            </button>
          </div>
        </div>

        {/* Two Factor Auth */}
        <div className="security-card">
          <div className="card-header">
            <ShieldCheck size={20} className="card-icon" />
            <h3>Double authentification</h3>
          </div>
          <div className="card-body">
            <div className="two-factor-info">
              <div className="two-factor-status">
                <span className={`status-badge ${twoFactorEnabled ? 'enabled' : 'disabled'}`}>
                  {twoFactorEnabled ? 'Activé' : 'Désactivé'}
                </span>
              </div>
              <p>Renforcez la sécurité de votre compte avec l'authentification à deux facteurs.</p>
            </div>
            <button 
              className={`btn-2fa ${twoFactorEnabled ? 'disable' : 'enable'}`}
              onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
            >
              {twoFactorEnabled ? (
                <>
                  <X size={16} />
                  Désactiver 2FA
                </>
              ) : (
                <>
                  <Shield size={16} />
                  Activer 2FA
                </>
              )}
            </button>
          </div>
        </div>

        {/* Active Sessions */}
        <div className="security-card full-width">
          <div className="card-header">
            <LogOut size={20} className="card-icon" />
            <h3>Sessions actives</h3>
            <button className="btn-ghost">Tout déconnecter</button>
          </div>
          <div className="card-body">
            <div className="sessions-list">
              {sessions.map((session) => (
                <div key={session.id} className="session-item">
                  <div className="session-info">
                    <div className="session-device">
                      <span className="device-icon">💻</span>
                      <span className="device-name">{session.device}</span>
                      {session.current && <span className="current-badge">Actuelle</span>}
                    </div>
                    <div className="session-details">
                      <span>{session.ip}</span>
                      <span>{session.location}</span>
                      <span>Dernière activité: {session.lastActive}</span>
                    </div>
                  </div>
                  {!session.current && (
                    <button className="btn-danger-sm">Déconnecter</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Login History */}
        <div className="security-card full-width">
          <div className="card-header">
            <Clock size={20} className="card-icon" />
            <h3>Historique des connexions</h3>
            <button className="btn-ghost">Voir tout</button>
          </div>
          <div className="card-body">
            <div className="history-list">
              {loginHistory.map((item, index) => (
                <div key={index} className="history-item">
                  <div className="history-info">
                    <span className="history-date">{item.date}</span>
                    <span className="history-ip">{item.ip}</span>
                    <span className="history-location">{item.location}</span>
                    <span className="history-device">{item.device}</span>
                  </div>
                  <span className={`history-status ${item.success ? 'success' : 'failed'}`}>
                    {item.success ? '✅ Succès' : '❌ Échec'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .security-page { animation: fadeIn 0.4s ease-out; padding: 0; max-width: 1400px; margin: 0 auto; }
        .security-header { margin-bottom: 30px; }
        .security-header h1 { font-size: 28px; font-weight: 700; color: #1a1a2e; margin: 0; }
        .security-header p { color: #6c757d; margin: 4px 0 0 0; }

        .security-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }
        .security-stats .stat-card {
          background: #fff;
          border-radius: 16px;
          padding: 20px 24px;
          border: 1px solid #e9ecef;
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .security-stats .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .security-stats .stat-icon.blue { background: rgba(247,151,30,0.12); color: #f7971e; }
        .security-stats .stat-icon.red { background: rgba(255,107,107,0.12); color: #ff6b6b; }
        .security-stats .stat-icon.emerald { background: rgba(34,197,94,0.12); color: #22c55e; }
        .security-stats .stat-icon.gray { background: rgba(108,117,125,0.12); color: #6c757d; }
        .security-stats .stat-value { font-size: 24px; font-weight: 700; color: #1a1a2e; margin: 0; }
        .security-stats .stat-label { font-size: 14px; color: #6c757d; margin: 0; }

        .security-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        .security-card {
          background: #fff;
          border-radius: 16px;
          border: 1px solid #e9ecef;
          padding: 24px;
          transition: all 0.3s ease;
        }
        .security-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
        .security-card.full-width { grid-column: 1 / -1; }

        .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }
        .card-header .card-icon { color: #f7971e; }
        .card-header h3 { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0; flex: 1; }
        .btn-ghost { padding: 4px 12px; background: transparent; border: 1px solid #e9ecef; border-radius: 6px; color: #6c757d; font-size: 12px; cursor: pointer; }
        .btn-ghost:hover { border-color: #f7971e; color: #f7971e; }

        .form-group { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; }
        .form-group label { font-size: 13px; font-weight: 500; color: #495057; }
        .input-with-toggle { position: relative; }
        .input-with-toggle .security-input { padding-right: 44px; }
        .toggle-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #adb5bd; cursor: pointer; }
        .security-input { width: 100%; padding: 10px 14px; border: 1.5px solid #e9ecef; border-radius: 8px; font-size: 14px; background: #f8f9fa; transition: all 0.2s ease; }
        .security-input:focus { outline: none; border-color: #f7971e; background: #fff; box-shadow: 0 0 0 3px rgba(247,151,30,0.1); }

        .btn-primary { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; background: linear-gradient(135deg, #f7971e, #ffd200); border: none; border-radius: 8px; color: #1a1a2e; font-weight: 600; cursor: pointer; width: 100%; justify-content: center; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(247,151,30,0.3); }

        .two-factor-info { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
        .status-badge { padding: 4px 14px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .status-badge.enabled { background: rgba(34,197,94,0.12); color: #22c55e; }
        .status-badge.disabled { background: rgba(108,117,125,0.12); color: #6c757d; }
        .btn-2fa { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; width: 100%; justify-content: center; }
        .btn-2fa.enable { background: #f7971e; color: #fff; }
        .btn-2fa.enable:hover { background: #e0891e; }
        .btn-2fa.disable { background: #ff6b6b; color: #fff; }
        .btn-2fa.disable:hover { background: #e55a5a; }

        .sessions-list { display: flex; flex-direction: column; gap: 12px; }
        .session-item { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #f8f9fa; border-radius: 10px; flex-wrap: wrap; gap: 8px; }
        .session-info { flex: 1; }
        .session-device { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; flex-wrap: wrap; }
        .device-icon { font-size: 18px; }
        .device-name { font-weight: 500; color: #1a1a2e; }
        .current-badge { font-size: 11px; background: rgba(34,197,94,0.12); color: #22c55e; padding: 2px 10px; border-radius: 20px; }
        .session-details { display: flex; gap: 16px; font-size: 12px; color: #6c757d; flex-wrap: wrap; }
        .btn-danger-sm { padding: 4px 12px; background: #ff6b6b; border: none; border-radius: 6px; color: #fff; font-size: 12px; cursor: pointer; }
        .btn-danger-sm:hover { background: #e55a5a; }

        .history-list { display: flex; flex-direction: column; gap: 8px; }
        .history-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; background: #f8f9fa; border-radius: 8px; flex-wrap: wrap; gap: 8px; }
        .history-info { display: flex; gap: 16px; font-size: 13px; color: #495057; flex-wrap: wrap; }
        .history-date { font-weight: 500; color: #1a1a2e; }
        .history-ip { font-family: monospace; }
        .history-status { font-weight: 600; font-size: 13px; }
        .history-status.success { color: #22c55e; }
        .history-status.failed { color: #ff6b6b; }

        @media (max-width: 992px) {
          .security-stats { grid-template-columns: repeat(2, 1fr); }
          .security-grid { grid-template-columns: 1fr; }
          .security-card.full-width { grid-column: 1; }
        }
        @media (max-width: 768px) {
          .security-stats { grid-template-columns: 1fr 1fr; }
          .session-details { flex-direction: column; gap: 2px; }
          .history-info { flex-direction: column; gap: 2px; }
        }
        @media (max-width: 480px) {
          .security-stats { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}