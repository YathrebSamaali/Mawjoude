import React, { useEffect, useState } from 'react';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminLoading from '../../components/shared/AdminLoading';
import { Scale, Eye, CheckCircle, XCircle } from 'lucide-react';
import adminService from '../../../services/adminService';

export default function Disputes() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDisputes = async () => {
      try {
        setLoading(true);
        const result = await adminService.getDisputes();
        const data = Array.isArray(result) ? result : result?.data ?? [];
        setDisputes(data);
      } catch (e) {
        setError(e.message || 'Erreur de chargement');
      } finally {
        setLoading(false);
      }
    };

    fetchDisputes();
  }, []);

  const intervene = async (id, status = 'RESOLVED') => {
    try {
      await adminService.interveneDispute(id, {
        status,
        adminAction: status,
        resolutionNote: 'Intervention administrative appliquée',
        resolutionHistory: 'Historique conservé par l’admin'
      });
      const result = await adminService.getDisputes();
      setDisputes(Array.isArray(result) ? result : result?.data ?? []);
    } catch (e) {
      setError(e.message || 'Erreur d’intervention');
    }
  };

  if (loading) return <AdminLoading message="Chargement des litiges..." />;
  if (error) return <div className="admin-empty-state">{error}</div>;

  return (
    <main className="admin-page">
      <AdminHeader title="Litiges" description="Consulter et intervenir sur les litiges client-vendor" icon={Scale} />
      <section className="admin-table-card">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Commande</th>
                <th>Client</th>
                <th>Vendor</th>
                <th>Motif</th>
                <th>Statut</th>
                <th>Priorité</th>
                <th>Historique</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {disputes.length === 0 && (
                <tr><td colSpan="9" className="empty-row">Aucun litige</td></tr>
              )}
              {disputes.map((item) => (
                <tr key={item.id}>
                  <td>#{item.id}</td>
                  <td>{item.orderNumber || item.orderId}</td>
                  <td>{item.customerName}</td>
                  <td>{item.vendorName}</td>
                  <td>{item.reason}</td>
                  <td><span className="badge">{item.status}</span></td>
                  <td><span className="badge">{item.priority}</span></td>
                  <td>{item.resolutionHistory || '—'}</td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-button" title="Voir" onClick={() => intervene(item.id, 'IN_REVIEW')}><Eye size={15} /></button>
                      <button className="icon-button success" title="Résoudre" onClick={() => intervene(item.id, 'RESOLVED')}><CheckCircle size={15} /></button>
                      <button className="icon-button danger" title="Clore" onClick={() => intervene(item.id, 'CLOSED')}><XCircle size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
