import React, { useEffect, useState } from 'react';
import { PackageCheck, Plus, RefreshCw, XCircle, RotateCcw } from 'lucide-react';
import AdminHeader from '../../components/shared/AdminHeader';
import logisticsService from '../../services/logisticsService';
import './logistics.css';

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [orderId, setOrderId] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [failedOnly, setFailedOnly] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [deliveryPage, carrierList] = await Promise.all([
        failedOnly ? logisticsService.getFailedDeliveries() : logisticsService.getDeliveries(),
        logisticsService.getCompanies(),
      ]);
      setDeliveries(deliveryPage?.content ?? deliveryPage?.items ?? []);
      setCompanies(carrierList ?? []);
      if (!companyId && carrierList?.length) setCompanyId(String(carrierList[0].id));
    } catch (error) { setMessage(error.response?.data?.message || 'Impossible de charger les livraisons.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [failedOnly]);

  const create = async (event) => {
    event.preventDefault();
    if (!orderId || !companyId) return;
    try { await logisticsService.createDelivery(orderId, Number(companyId)); setOrderId(''); setMessage('Livraison créée.'); await load(); }
    catch (error) { setMessage(error.response?.data?.message || 'Création refusée. Vérifiez que tous les colis sont reçus au hub.'); }
  };
  const cancel = async (id) => {
    try { await logisticsService.cancelDelivery(id); await load(); } catch (error) { setMessage(error.response?.data?.message || 'Annulation impossible.'); }
  };
  const assign = async (deliveryId, nextCompanyId) => {
    try { await logisticsService.assignCarrier(deliveryId, Number(nextCompanyId)); setMessage('Transporteur attribué.'); await load(); }
    catch (error) { setMessage(error.response?.data?.message || 'Attribution impossible.'); }
  };
  const returnDelivery = async (id) => {
    try { await logisticsService.markReturned(id); setMessage('Retour de livraison enregistré.'); await load(); }
    catch (error) { setMessage(error.response?.data?.message || 'Retour impossible.'); }
  };

  return <main className="logistics-page">
    <AdminHeader title="Livraisons" description="Une commande globale, un colis final et un tracking unique." icon={PackageCheck} actions={[{ label: 'Actualiser', icon: <RefreshCw size={16} />, onClick: load }]} />
    {message && <div className="logistics-message">{message}</div>}
    <div className="logistics-panel">
      <div className="logistics-toolbar"><h2>Créer une livraison globale</h2></div>
      <form className="logistics-form" onSubmit={create}><label>Commande globale<input value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="1001" inputMode="numeric" /></label><label>Transporteur<select value={companyId} onChange={(event) => setCompanyId(event.target.value)}><option value="">Sélectionner</option>{companies.filter((item) => item.active).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button className="logistics-button" type="submit"><Plus size={15} /> Créer</button></form>
    </div>
    <div className="logistics-panel">
      <div className="logistics-toolbar">
        <h2>Suivi des colis</h2>
        <button className="logistics-button secondary" onClick={() => setFailedOnly(!failedOnly)}>{failedOnly ? 'Voir toutes' : 'Voir les livraisons échouées'}</button>
      </div>
      <table className="logistics-table"><thead><tr><th>Commande</th><th>Transporteur</th><th>Tracking</th><th>Statut</th><th>Montant COD</th><th>Action</th></tr></thead><tbody>{loading ? <tr><td colSpan="6">Chargement...</td></tr> : deliveries.length === 0 ? <tr><td colSpan="6">Aucune livraison.</td></tr> : deliveries.map((item) => <tr key={item.id}><td>#{item.orderId}</td><td><select className="logistics-select" value={item.deliveryCompanyId ?? ''} onChange={(event) => assign(item.id, event.target.value)}><option value="">Sélectionner</option>{companies.filter((company) => company.active).map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}</select></td><td>{item.trackingNumber || '—'}</td><td><span className={`logistics-badge ${item.status === 'DELIVERED' ? 'success' : item.status === 'FAILED' ? 'danger' : item.status === 'RETURNED' ? 'warning' : 'warning'}`}>{item.status}</span></td><td>{Number(item.codAmount || 0).toFixed(2)} TND</td><td><div className="logistics-actions">{!['DELIVERED', 'CANCELLED', 'RETURNED'].includes(item.status) && <button className="logistics-button secondary" onClick={() => cancel(item.id)}><XCircle size={15} /> Annuler</button>}{item.status !== 'RETURNED' && <button className="logistics-button secondary" onClick={() => returnDelivery(item.id)}><RotateCcw size={15} /> Retour</button>}</div></td></tr>)}</tbody></table>
    </div>
  </main>;
}
