import React, { useEffect, useState } from 'react';
import { ClipboardCheck, RefreshCw } from 'lucide-react';
import AdminHeader from '../../components/shared/AdminHeader';
import logisticsService from '../../services/logisticsService';
import './logistics.css';

const statusClass = (status) => status === 'RECEIVED' ? 'success' : status === 'PARTIAL_RECEPTION' ? 'danger' : 'warning';

export default function Hub() {
  const [receptions, setReceptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const page = await logisticsService.getReceptions();
      setReceptions(page?.content ?? page?.items ?? []);
    } catch (error) { setMessage(error.response?.data?.message || 'Impossible de charger les réceptions.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const confirm = async (reception) => {
    const quantity = window.prompt(`Quantité reçue pour ${reception.vendorName}`, String(reception.quantityExpected));
    if (quantity === null) return;
    setWorkingId(reception.sellerOrderId);
    setMessage('');
    try {
      await logisticsService.confirmReception(reception.sellerOrderId, { quantityReceived: Number(quantity), notes: 'Réception confirmée depuis le hub.' });
      await load();
    } catch (error) { setMessage(error.response?.data?.message || 'La réception n’a pas pu être confirmée.'); }
    finally { setWorkingId(null); }
  };

  return <main className="logistics-page">
    <AdminHeader title="Centre central" description="Contrôlez les colis reçus avant la préparation finale." icon={ClipboardCheck} actions={[{ label: 'Actualiser', icon: <RefreshCw size={16} />, onClick: load }]} />
    {message && <div className="logistics-message">{message}</div>}
    <div className="logistics-panel">
      <div className="logistics-toolbar"><h2>Réceptions vendeurs</h2><span>{receptions.length} entrée(s)</span></div>
      <table className="logistics-table"><thead><tr><th>Commande</th><th>Vendeur</th><th>Attendu</th><th>Reçu</th><th>Statut</th><th>Action</th></tr></thead>
        <tbody>{loading ? <tr><td colSpan="6">Chargement...</td></tr> : receptions.length === 0 ? <tr><td colSpan="6">Aucune réception enregistrée.</td></tr> : receptions.map((item) => <tr key={item.sellerOrderId}><td>#{item.orderId}</td><td>{item.vendorName || '—'}</td><td>{item.quantityExpected}</td><td>{item.quantityReceived}</td><td><span className={`logistics-badge ${statusClass(item.status)}`}>{item.status}</span></td><td><button className="logistics-button" disabled={workingId === item.sellerOrderId || item.status === 'RECEIVED'} onClick={() => confirm(item)}>{item.status === 'RECEIVED' ? 'Confirmé' : 'Confirmer'}</button></td></tr>)}</tbody>
      </table>
    </div>
  </main>;
}
