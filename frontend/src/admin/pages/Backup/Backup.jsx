// src/admin/pages/Backup/Backup.jsx
import React, { useState } from 'react';
import { 
  Database, Download, Upload, Clock, CheckCircle,
  AlertCircle, RefreshCw, Trash2, MoreVertical, X, Plus
} from 'lucide-react';
import './Backup.css';

export default function Backup() {
  const [backupList] = useState([
    { id: 1, name: 'Sauvegarde complète', date: '2024-01-15 14:00:00', size: '256 MB', status: 'Succès', type: 'Complète' },
    { id: 2, name: 'Sauvegarde base de données', date: '2024-01-15 08:00:00', size: '89 MB', status: 'Succès', type: 'BDD' },
    { id: 3, name: 'Sauvegarde fichiers', date: '2024-01-14 14:00:00', size: '167 MB', status: 'Succès', type: 'Fichiers' },
    { id: 4, name: 'Sauvegarde complète', date: '2024-01-14 08:00:00', size: '254 MB', status: 'Échec', type: 'Complète' },
    { id: 5, name: 'Sauvegarde base de données', date: '2024-01-13 14:00:00', size: '87 MB', status: 'Succès', type: 'BDD' },
  ]);

  const backupStats = [
    { title: 'Sauvegardes', value: '24', icon: <Database size={20} />, color: 'indigo' },
    { title: 'Dernière sauvegarde', value: '14:00', icon: <Clock size={20} />, color: 'blue' },
    { title: 'Espace utilisé', value: '2.4 GB', icon: <Database size={20} />, color: 'emerald' },
    { title: 'Succès', value: '96%', icon: <CheckCircle size={20} />, color: 'emerald' },
  ];

  const getStatusBadge = (status) => {
    if (status === 'Succès') {
      return <span className="backup-status success"><CheckCircle size={12} /> Succès</span>;
    }
    return <span className="backup-status error"><AlertCircle size={12} /> Échec</span>;
  };

  return (
    <div className="backup-page">
      <div className="backup-header">
        <div>
          <h1>Sauvegardes</h1>
          <p>Gérez les sauvegardes de vos données</p>
        </div>
        <div className="backup-actions">
          <button className="btn-primary">
            <Plus size={16} />
            Nouvelle sauvegarde
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="backup-stats">
        {backupStats.map((stat, index) => (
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

      {/* Backup Actions */}
      <div className="backup-actions-grid">
        <div className="action-card">
          <div className="action-icon"><Download size={24} /></div>
          <h3>Télécharger</h3>
          <p>Télécharger la dernière sauvegarde</p>
          <button className="btn-secondary">Télécharger</button>
        </div>
        <div className="action-card">
          <div className="action-icon"><Upload size={24} /></div>
          <h3>Restaurer</h3>
          <p>Restaurer une sauvegarde existante</p>
          <button className="btn-secondary">Restaurer</button>
        </div>
        <div className="action-card">
          <div className="action-icon"><RefreshCw size={24} /></div>
          <h3>Programmer</h3>
          <p>Programmer des sauvegardes automatiques</p>
          <button className="btn-secondary">Configurer</button>
        </div>
        <div className="action-card">
          <div className="action-icon"><Cloud size={24} /></div>
          <h3>Cloud</h3>
          <p>Configurer la sauvegarde cloud</p>
          <button className="btn-secondary">Configurer</button>
        </div>
      </div>

      {/* Backup List */}
      <div className="backup-table-card">
        <div className="table-header">
          <h2>Historique des sauvegardes</h2>
          <div className="table-filters">
            <select className="filter-select">
              <option value="all">Tous les types</option>
              <option value="complete">Complète</option>
              <option value="bdd">BDD</option>
              <option value="files">Fichiers</option>
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="backup-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Date</th>
                <th>Taille</th>
                <th>Type</th>
                <th>Statut</th>
                <th className="actions-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {backupList.map((backup) => (
                <tr key={backup.id} className="backup-row">
                  <td>
                    <div className="backup-name">
                      <Database size={16} />
                      <span>{backup.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="backup-date">{backup.date}</span>
                  </td>
                  <td>
                    <span className="backup-size">{backup.size}</span>
                  </td>
                  <td>
                    <span className="backup-type">{backup.type}</span>
                  </td>
                  <td>
                    {getStatusBadge(backup.status)}
                  </td>
                  <td>
                    <div className="backup-actions-btns">
                      <button className="action-btn download" title="Télécharger">
                        <Download size={16} />
                      </button>
                      <button className="action-btn restore" title="Restaurer">
                        <Upload size={16} />
                      </button>
                      <button className="action-btn delete" title="Supprimer">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span>Affichage de <strong>5</strong> sauvegardes</span>
          <div className="pagination">
            <button className="footer-btn" disabled>Précédent</button>
            <button className="footer-btn active">1</button>
            <button className="footer-btn">2</button>
            <button className="footer-btn">3</button>
            <button className="footer-btn">Suivant</button>
          </div>
        </div>
      </div>

      <style>{`
        .backup-page { animation: fadeIn 0.4s ease-out; padding: 0; max-width: 1400px; margin: 0 auto; }
        .backup-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; flex-wrap: wrap; gap: 16px; }
        .backup-header h1 { font-size: 28px; font-weight: 700; color: #1a1a2e; margin: 0; }
        .backup-header p { color: #6c757d; margin: 4px 0 0 0; }

        .btn-primary { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; background: linear-gradient(135deg, #f7971e, #ffd200); border: none; border-radius: 12px; color: #1a1a2e; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.3s ease; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(247,151,30,0.3); }
        .btn-secondary { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; color: #495057; font-weight: 500; font-size: 13px; cursor: pointer; transition: all 0.2s ease; }
        .btn-secondary:hover { border-color: #f7971e; color: #f7971e; background: #fff8f0; }

        .backup-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
        .backup-stats .stat-card { background: #fff; border-radius: 16px; padding: 20px 24px; border: 1px solid #e9ecef; display: flex; align-items: center; gap: 16px; transition: all 0.3s ease; }
        .backup-stats .stat-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.06); }
        .backup-stats .stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
        .backup-stats .stat-icon.indigo { background: rgba(99,102,241,0.12); color: #6366f1; }
        .backup-stats .stat-icon.blue { background: rgba(58,123,213,0.12); color: #3a7bd5; }
        .backup-stats .stat-icon.emerald { background: rgba(34,197,94,0.12); color: #22c55e; }
        .backup-stats .stat-value { font-size: 24px; font-weight: 700; color: #1a1a2e; margin: 0; }
        .backup-stats .stat-label { font-size: 14px; color: #6c757d; margin: 0; }

        .backup-actions-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
        .action-card { background: #fff; border-radius: 16px; border: 1px solid #e9ecef; padding: 24px; text-align: center; transition: all 0.3s ease; }
        .action-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.06); }
        .action-icon { width: 56px; height: 56px; border-radius: 50%; background: rgba(247,151,30,0.1); color: #f7971e; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; }
        .action-card h3 { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0; }
        .action-card p { font-size: 13px; color: #6c757d; margin: 4px 0 12px; }

        .backup-table-card { background: #fff; border-radius: 16px; border: 1px solid #e9ecef; overflow: hidden; }
        .table-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #f1f3f5; flex-wrap: wrap; gap: 12px; }
        .table-header h2 { font-size: 18px; font-weight: 600; color: #1a1a2e; margin: 0; }
        .table-filters .filter-select { padding: 8px 12px; border: 1px solid #e9ecef; border-radius: 8px; font-size: 13px; background: #f8f9fa; color: #495057; }

        .table-wrapper { overflow-x: auto; }
        .backup-table { width: 100%; border-collapse: collapse; font-size: 14px; }
        .backup-table thead { background: #f8f9fa; }
        .backup-table th { padding: 14px 20px; text-align: left; font-weight: 600; color: #495057; font-size: 12px; text-transform: uppercase; border-bottom: 2px solid #e9ecef; }
        .backup-table td { padding: 14px 20px; border-bottom: 1px solid #f1f3f5; vertical-align: middle; }
        .backup-row:hover { background: #fafbfc; }

        .backup-name { display: flex; align-items: center; gap: 8px; font-weight: 500; color: #1a1a2e; }
        .backup-date { color: #6c757d; font-size: 13px; }
        .backup-size { font-weight: 500; color: #1a1a2e; }
        .backup-type { padding: 2px 10px; border-radius: 20px; font-size: 11px; font-weight: 500; background: #e9ecef; color: #495057; }

        .backup-status { display: inline-flex; align-items: center; gap: 4px; padding: 2px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .backup-status.success { background: rgba(34,197,94,0.12); color: #22c55e; }
        .backup-status.error { background: rgba(255,107,107,0.12); color: #ff6b6b; }

        .backup-actions-btns { display: flex; gap: 4px; justify-content: center; }
        .action-btn { padding: 6px; border: none; border-radius: 6px; background: transparent; cursor: pointer; transition: all 0.2s ease; color: #adb5bd; display: flex; align-items: center; justify-content: center; }
        .action-btn.download:hover { background: rgba(58,123,213,0.1); color: #3a7bd5; }
        .action-btn.restore:hover { background: rgba(34,197,94,0.1); color: #22c55e; }
        .action-btn.delete:hover { background: rgba(255,107,107,0.1); color: #ff6b6b; }

        .table-footer { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; border-top: 1px solid #f1f3f5; flex-wrap: wrap; gap: 12px; }
        .table-footer span { font-size: 13px; color: #6c757d; }
        .pagination { display: flex; gap: 4px; }
        .footer-btn { padding: 6px 14px; border: 1px solid #e9ecef; border-radius: 8px; background: #fff; color: #495057; font-size: 13px; cursor: pointer; transition: all 0.2s ease; }
        .footer-btn:hover:not(:disabled):not(.active) { border-color: #f7971e; color: #f7971e; }
        .footer-btn.active { background: linear-gradient(135deg, #f7971e, #ffd200); border-color: #f7971e; color: #1a1a2e; font-weight: 600; }
        .footer-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        @media (max-width: 1200px) {
          .backup-actions-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 992px) {
          .backup-stats { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 768px) {
          .backup-header { flex-direction: column; align-items: flex-start; }
          .backup-actions { width: 100%; }
          .backup-actions button { width: 100%; justify-content: center; }
          .backup-stats { grid-template-columns: 1fr 1fr; gap: 12px; }
          .backup-actions-grid { grid-template-columns: 1fr; }
          .backup-actions-grid .action-card { padding: 16px; }
          .table-footer { flex-direction: column; align-items: stretch; gap: 12px; }
          .pagination { justify-content: center; }
        }
        @media (max-width: 480px) {
          .backup-stats { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}