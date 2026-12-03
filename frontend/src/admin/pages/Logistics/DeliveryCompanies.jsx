import React, { useEffect, useState } from 'react';
import { Building2, Plus, RefreshCw } from 'lucide-react';
import AdminHeader from '../../components/shared/AdminHeader';
import logisticsService from '../../services/logisticsService';
import './logistics.css';

const initialForm = { name: '', phone: '', email: '', apiBaseUrl: '' };

export default function DeliveryCompanies() {
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const load = async () => { setLoading(true); try { setCompanies(await logisticsService.getCompanies()); } catch (error) { setMessage(error.response?.data?.message || 'Impossible de charger les transporteurs.'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const update = (event) => setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  const create = async (event) => { event.preventDefault(); try { await logisticsService.createCompany(form); setForm(initialForm); setMessage('Transporteur ajouté.'); await load(); } catch (error) { setMessage(error.response?.data?.message || 'Création impossible.'); } };
  const toggle = async (company) => { try { await logisticsService.setCompanyActive(company.id, !company.active); await load(); } catch (error) { setMessage(error.response?.data?.message || 'Mise à jour impossible.'); } };
  return <main className="logistics-page"><AdminHeader title="Sociétés de livraison" description="Gérez les transporteurs disponibles pour les commandes globales." icon={Building2} actions={[{ label: 'Actualiser', icon: <RefreshCw size={16} />, onClick: load }]} />{message && <div className="logistics-message">{message}</div>}<div className="logistics-panel"><div className="logistics-toolbar"><h2>Ajouter un transporteur</h2></div><form className="logistics-form" onSubmit={create}><label>Nom<input name="name" required value={form.name} onChange={update} placeholder="Société X" /></label><label>Téléphone<input name="phone" value={form.phone} onChange={update} /></label><label>Email<input name="email" type="email" value={form.email} onChange={update} /></label><label>URL API<input name="apiBaseUrl" value={form.apiBaseUrl} onChange={update} placeholder="https://..." /></label><button className="logistics-button" type="submit"><Plus size={15} /> Ajouter</button></form></div><div className="logistics-panel"><table className="logistics-table"><thead><tr><th>Nom</th><th>Contact</th><th>API</th><th>Statut</th><th>Action</th></tr></thead><tbody>{loading ? <tr><td colSpan="5">Chargement...</td></tr> : companies.length === 0 ? <tr><td colSpan="5">Aucun transporteur configuré.</td></tr> : companies.map((company) => <tr key={company.id}><td>{company.name}</td><td>{company.phone || company.email || '—'}</td><td>{company.apiBaseUrl || 'Provider de référence'}</td><td><span className={`logistics-badge ${company.active ? 'success' : 'danger'}`}>{company.active ? 'ACTIF' : 'INACTIF'}</span></td><td><button className="logistics-button secondary" onClick={() => toggle(company)}>{company.active ? 'Désactiver' : 'Activer'}</button></td></tr>)}</tbody></table></div></main>;
}
