import React, { useEffect, useState } from 'react';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminLoading from '../../components/shared/AdminLoading';
import { RefreshCw, Eye, CheckCircle, XCircle } from 'lucide-react';
import adminService from '../../../services/adminService';

export default function Returns() {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReturns = async () => {
      try {
        setLoading(true);
        const result = await adminService.getReturns();
        const data = Array.isArray(result) ? result : result?.data ?? [];
        setReturns(data);
      } catch (e) {
        setError(e.message || 'Erreur de chargement');
      } finally {
        setLoading(false);
      }
    };

    fetchReturns();
  }, []);

  const process = async (id, status = 'APPROVED') => {
    try {
      await adminService.processReturn(id, {
        status,
        decision: status,
        resolutionNote: 'Traitement administrateur enregistré',
        adminEmail: 'admin@admin.com'
      });
      const result = await adminService.getReturns();
      setReturns(Array.isArray(result) ? result : result?.data ?? []);
    } catch (e) {
      setError(e.message || 'Erreur de traitement');
    }
  };

  if (loading) return <AdminLoading message="Chargement des demandes de retour..." />;
  if (error) return <div className="admin-empty-state">{error}</div>;

  return (
    <main className="admin-page">
      <AdminHeader title="Retours" description="Consulter et traiter les demandes de retour" icon={RefreshCw} />
      <section className="admin-table-card">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Commande</th>
                <th>Client</th>
                <th>Produit</th>
                <th>Motif</th>
                <th>Statut</th>
                <th>Priorité</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {returns.length === 0 && (
                <tr><td colSpan="8" className="empty-row">Aucune demande de retour</td></tr>
              )}
              {returns.map((item) => (
                <tr key={item.id}>
                  <td>#{item.id}</td>
                  <td>{item.orderNumber || item.orderId}</td>
                  <td>{item.customerName || item.customerEmail}</td>
                  <td>{item.productName || item.productId}</td>
                  <td>{item.reason}</td>
                  <td><span className="badge">{item.status}</span></td>
                  <td><span className="badge">{item.priority}</span></td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-button" title="Voir" onClick={() => process(item.id, 'APPROVED')}><Eye size={15} /></button>
                      <button className="icon-button success" title="Approuver" onClick={() => process(item.id, 'APPROVED')}><CheckCircle size={15} /></button>
                      <button className="icon-button danger" title="Refuser" onClick={() => process(item.id, 'REJECTED')}><XCircle size={15} /></button>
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
