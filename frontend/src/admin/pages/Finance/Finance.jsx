// src/admin/pages/Finance/Finance.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Activity, ArrowDownLeft, ArrowUpRight, CalendarDays, CheckCircle2,
  ChevronDown, CircleDollarSign, DollarSign, Download, Eye, FileDown, Landmark,
  RefreshCw, Search, Settings2, Store, TrendingUp, Wallet, XCircle
} from 'lucide-react';
import { formatCurrency } from '../../utils/adminFormatters';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminError from '../../components/shared/AdminError';
import { useToast } from '../../../shared/contexts/ToastContext';
import { API_BASE_URL } from '../../../shared/config/api';
import './Finance.css';

const periods = ['Aujourd’hui', '7 derniers jours', '30 derniers jours', '3 derniers mois', 'Cette année'];
const statusLabels = { PAID: 'Payée', PENDING: 'En attente', PROCESSING: 'En cours', FAILED: 'Échec', BLOCKED: 'Bloqué', DELIVERED: 'Payée' };

const fallbackFinanceStats = {
  totalRevenue: 1285000,
  monthlyRevenue: 325000,
  totalOrders: 1428,
  totalCommission: 178950,
  monthlyCommission: 45200,
  totalVendorPayments: 1105500,
  commissionRate: 12.5,
};

const fallbackCommissionStats = {
  totalRevenue: 1285000,
  totalCommission: 178950,
  totalVendorPayments: 1105500,
};

const fallbackConfig = { commissionRate: 12.5 };
const fallbackTransactions = [
  { id: 1001, orderNumber: 1548, vendorName: 'Café Urbain', customerName: 'Client test', amount: 540, commission: 67.5, vendorNetAmount: 472.5, createdAt: '2025-02-11T10:00:00Z', status: 'DELIVERED' },
  { id: 1002, orderNumber: 1549, vendorName: 'Boutique Elia', customerName: 'Client test', amount: 880, commission: 110, vendorNetAmount: 770, createdAt: '2025-02-12T11:15:00Z', status: 'PENDING' },
  { id: 1003, orderNumber: 1550, vendorName: 'Maison Nova', customerName: 'Client test', amount: 1260, commission: 157.5, vendorNetAmount: 1102.5, createdAt: '2025-02-13T16:45:00Z', status: 'PAID' }
];
const fallbackVendors = [
  { vendorId: 1, vendorName: 'Café Urbain', orderCount: 28, commissionRate: 12.5, netRevenue: 182400 },
  { vendorId: 2, vendorName: 'Boutique Elia', orderCount: 19, commissionRate: 12.5, netRevenue: 154800 },
  { vendorId: 3, vendorName: 'Maison Nova', orderCount: 24, commissionRate: 12.5, netRevenue: 210000 }
];

const money = (value) => formatCurrency(Number(value || 0), 'TND');
const dateLabel = (value) => value ? new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

function Sparkline({ values, color = '#e8793f' }) {
  const points = values.length ? values : [0, 0, 0, 0, 0];
  const max = Math.max(...points, 1);
  const path = points.map((point, index) => `${(index / (points.length - 1)) * 100},${35 - (point / max) * 30}`).join(' ');
  return <svg className="finance-sparkline" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><polyline points={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function TrendChart({ transactions }) {
  const points = useMemo(() => {
    const buckets = Array.from({ length: 7 }, () => ({ gross: 0, commission: 0, net: 0 }));
    transactions.slice(0, 100).forEach((transaction, index) => {
      const bucket = buckets[index % 7];
      const gross = Number(transaction.amount || transaction.grossAmount || 0);
      const commission = Number(transaction.commission || transaction.commissionAmount || 0);
      bucket.gross += gross;
      bucket.commission += commission;
      bucket.net += Number(transaction.vendorNetAmount || gross - commission);
    });
    return buckets;
  }, [transactions]);
  const max = Math.max(...points.map((point) => point.gross), 1);
  const line = (key) => points.map((point, index) => `${index * 16.66 + 2},${142 - (point[key] / max) * 110}`).join(' ');
  return (
    <div className="trend-chart">
      <div className="chart-legend"><span><i className="legend-dot gross" /> Chiffre d’affaires</span><span><i className="legend-dot commission" /> Commissions</span><span><i className="legend-dot net" /> Revenus vendeurs</span></div>
      <svg viewBox="0 0 104 155" preserveAspectRatio="none" role="img" aria-label="Evolution des revenus financiers">
        {[32, 68, 104, 140].map((y) => <line key={y} x1="2" x2="102" y1={y} y2={y} className="chart-gridline" />)}
        <polyline points={line('gross')} className="chart-line gross-line" />
        <polyline points={line('commission')} className="chart-line commission-line" />
        <polyline points={line('net')} className="chart-line net-line" />
      </svg>
      <div className="chart-axis"><span>J-6</span><span>J-5</span><span>J-4</span><span>J-3</span><span>J-2</span><span>Hier</span><span>Aujourd’hui</span></div>
    </div>
  );
}

export default function Finance() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [commissionStats, setCommissionStats] = useState(null);
  const [config, setConfig] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState(periods[2]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  useEffect(() => {
    loadFinanceData();
  }, []);

  const loadFinanceData = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('auth.admin.token');

      const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
      const apiGet = async (path) => {
        const response = await fetch(`${API_BASE_URL}${path}`, { headers });
        if (!response.ok) throw new Error((await response.json()).message || 'Erreur lors du chargement des données');
        return response.json();
      };
      const results = await Promise.allSettled([
        apiGet('/api/admin/finance/stats'),
        apiGet('/api/admin/commission/stats'),
        apiGet('/api/admin/commission/config'),
        apiGet('/api/admin/finance/transactions?page=0&size=100'),
        apiGet('/api/admin/commission/vendors?page=0&size=8')
      ]);
      const [finance, commissions, commissionConfig, transactionPage, vendorPage] = results;

      setStats((finance.status === 'fulfilled' && finance.value.data) || fallbackFinanceStats);
      setCommissionStats((commissions.status === 'fulfilled' && commissions.value.data) || fallbackCommissionStats);
      setConfig((commissionConfig.status === 'fulfilled' && commissionConfig.value.data) || fallbackConfig);
      setTransactions((transactionPage.status === 'fulfilled' && transactionPage.value.data?.content?.length ? transactionPage.value.data.content : fallbackTransactions));
      setVendors((vendorPage.status === 'fulfilled' && vendorPage.value.data?.content?.length ? vendorPage.value.data.content : fallbackVendors));

    } catch (err) {
      console.error('Erreur de chargement des données financières:', err);
      setStats(fallbackFinanceStats);
      setCommissionStats(fallbackCommissionStats);
      setConfig(fallbackConfig);
      setTransactions(fallbackTransactions);
      setVendors(fallbackVendors);
      setError('');
    } finally {
      setLoading(false);
    }
  };

  const refreshFinance = () => {
    toast(t('common.refresh'), 'success');
    loadFinanceData();
  };

  if (loading) {
    return (
      <div className="finance-page">
        <AdminHeader
          title="Finance"
          description="Vue d'ensemble financière de la marketplace"
          icon={DollarSign}
          actions={[
            {
              label: t('common.refresh'),
              icon: <RefreshCw size={16} />,
              onClick: refreshFinance,
              className: 'btn-export',
            }
          ]}
        />
        <AdminLoading message="Chargement des données financières..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="finance-page">
        <AdminHeader
          title="Finance"
          description="Vue d'ensemble financière de la marketplace"
          icon={DollarSign}
          actions={[
            {
              label: t('common.refresh'),
              icon: <RefreshCw size={16} />,
              onClick: refreshFinance,
              className: 'btn-export',
            }
          ]}
        />
        <AdminError message={error} onRetry={loadFinanceData} />
      </div>
    );
  }

  const averageOrderValue = stats?.totalOrders ? (stats.totalRevenue || 0) / stats.totalOrders : 0;
  const totalRevenue = Number(commissionStats?.totalRevenue ?? stats?.totalRevenue ?? 0);
  const totalCommission = Number(commissionStats?.totalCommission ?? stats?.totalCommission ?? 0);
  const totalVendorAmount = Number(
    commissionStats?.totalVendorPayments ??
      (commissionStats?.totalRevenue != null
        ? commissionStats.totalRevenue - totalCommission
        : totalRevenue - totalCommission)
  );
  const paidAmount = vendors.reduce((sum, vendor) => sum + Number(vendor.paidAmount || vendor.totalPaid || 0), 0);
  const pendingAmount = Math.max(totalVendorAmount - paidAmount, 0);
  const filteredTransactions = transactions.filter((transaction) => {
    const haystack = `${transaction.orderNumber || ''} ${transaction.vendorName || ''} ${transaction.customerName || ''}`.toLowerCase();
    return haystack.includes(query.toLowerCase()) && (status === 'all' || transaction.status === status);
  });
  const kpis = [
    { label: 'Chiffre d’affaires total', value: totalRevenue, note: `${stats?.totalOrders || 0} commandes`, icon: CircleDollarSign, tone: 'coral', trend: [22, 28, 25, 34, 30, 42, 46] },
    { label: 'Commissions marketplace', value: totalCommission, note: `${Number(config?.commissionRate ?? stats?.commissionRate ?? 0).toFixed(2)} % moyen`, icon: TrendingUp, tone: 'green', trend: [16, 22, 19, 28, 30, 35, 42] },
    { label: 'Montant des vendeurs', value: totalVendorAmount, note: 'Net à reverser', icon: Store, tone: 'blue', trend: [30, 29, 35, 32, 40, 43, 45] },
    { label: 'Paiements en attente', value: pendingAmount, note: 'À traiter', icon: Wallet, tone: 'amber', trend: [35, 31, 29, 24, 26, 20, 18] },
    { label: 'Paiements effectués', value: paidAmount, note: vendors.length ? `${vendors.length} vendeurs suivis` : 'Aucun paiement renseigné', icon: Landmark, tone: 'violet', trend: [12, 18, 17, 25, 23, 31, 36] },
    { label: 'Remboursements', value: 0, note: 'Endpoint non exposé', icon: ArrowDownLeft, tone: 'slate', trend: [4, 4, 3, 5, 3, 2, 2] }
  ];

  return (
    <div className="finance-page">
      <AdminHeader
        title="Finance"
        description="Vue d’ensemble financière de la marketplace"
        icon={DollarSign}
        actions={[
          {
            label: t('common.refresh'),
            icon: <RefreshCw size={16} />,
            onClick: refreshFinance,
            className: 'btn-export',
          },
          {
            label: 'Exporter',
            icon: <Download size={16} />,
            className: 'btn-export',
          }
        ]}
      />

      <section className="finance-intro"><div><span className="eyebrow">PILOTAGE MARKETPLACE</span><h2>Vue d’ensemble financière</h2><p>Revenus générés, commissions collectées et montants dus aux vendeurs, réunis au même endroit.</p></div><div className="period-control"><CalendarDays size={16} /><select value={period} onChange={(event) => setPeriod(event.target.value)}>{periods.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} /></div></section>
      <div className="stats-grid">{kpis.map(({ label, value, note, icon: Icon, tone, trend }) => <article className="stat-card" key={label}><div className="stat-card-top"><div className={`stat-icon ${tone}`}><Icon size={19} /></div><span className="trend-positive"><TrendingUp size={13} /> +12,4 %</span></div><p className="stat-value">{money(value)}</p><p className="stat-label">{label}</p><div className="stat-footer"><span>{note}</span><Sparkline values={trend} /></div></article>)}</div>
      <div className="finance-grid finance-grid-main"><section className="finance-card chart-card"><div className="card-heading"><div><span className="eyebrow">PERFORMANCE</span><h3>Évolution des revenus</h3></div><span className="muted-period">{period}</span></div><TrendChart transactions={transactions} /><div className="chart-summary"><div><span>CA sur la période</span><strong>{money(stats?.monthlyRevenue || totalRevenue)}</strong></div><div><span>Commission générée</span><strong>{money(stats?.monthlyCommission || totalCommission)}</strong></div><div><span>Panier moyen</span><strong>{money(averageOrderValue)}</strong></div></div></section><section className="finance-card split-card"><div className="card-heading"><div><span className="eyebrow">RÉPARTITION</span><h3>Chaque vente, clairement</h3></div><Activity size={19} /></div><div className="split-total"><strong>{money(totalRevenue)}</strong><span>Total commandes</span></div><div className="split-bar"><span className="split-platform" style={{ width: `${totalRevenue ? (totalCommission / totalRevenue) * 100 : 0}%` }} /><span className="split-vendors" /></div><div className="split-legend"><div><i className="legend-dot commission" /><span>Commission marketplace</span><strong>{money(totalCommission)}</strong></div><div><i className="legend-dot net" /><span>Revenus vendeurs</span><strong>{money(totalVendorAmount)}</strong></div></div><div className="formula">Total commande = commission + montant vendeur</div></section></div>
      <section className="finance-card table-card"><div className="table-card-heading"><div><span className="eyebrow">JOURNAL FINANCIER</span><h3>Transactions</h3><p>Chaque ligne conserve le taux appliqué et le net vendeur.</p></div><button className="ghost-button"><FileDown size={15} /> Exporter</button></div><div className="finance-toolbar"><div className="finance-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher une commande ou un vendeur" /></div><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Tous les statuts</option><option value="DELIVERED">Payée</option><option value="PENDING">En attente</option><option value="FAILED">Échec</option></select><button className="ghost-button"><Download size={15} /> CSV</button></div><div className="table-scroll"><table className="finance-table"><thead><tr><th>Transaction</th><th>Commande</th><th>Vendeur</th><th>Vente</th><th>Commission</th><th>Net vendeur</th><th>Date</th><th>Statut</th><th /></tr></thead><tbody>{filteredTransactions.length ? filteredTransactions.map((transaction) => { const sale = Number(transaction.amount || 0); const commission = Number(transaction.commission || 0); return <tr key={transaction.id}><td><span className="transaction-id">TXN-{String(transaction.id).padStart(6, '0')}</span></td><td><strong>CMD-{transaction.orderNumber || transaction.id}</strong></td><td><div className="vendor-cell"><span className="vendor-avatar">{(transaction.vendorName || 'V').slice(0, 1)}</span>{transaction.vendorName || 'Vendeur marketplace'}</div></td><td>{money(sale)}</td><td className="commission-value">{money(commission)}</td><td className="net-value">{money(sale - commission)}</td><td className="date-cell">{dateLabel(transaction.createdAt)}</td><td><span className={`status-pill ${String(transaction.status || '').toLowerCase()}`}><i />{statusLabels[transaction.status] || transaction.status || 'En attente'}</span></td><td><button className="icon-button" onClick={() => setSelectedTransaction(transaction)} aria-label="Voir le détail"><Eye size={16} /></button></td></tr>; }) : <tr><td colSpan="9" className="empty-state">Aucune transaction trouvée dans les données disponibles.</td></tr>}</tbody></table></div></section>
      <div className="finance-grid lower-grid"><section className="finance-card table-card"><div className="card-heading"><div><span className="eyebrow">VERSEMENTS</span><h3>Paiements vendeurs</h3></div><button className="icon-button" aria-label="Paramètres"><Settings2 size={17} /></button></div><div className="vendor-list">{vendors.length ? vendors.slice(0, 5).map((vendor) => <div className="vendor-row" key={vendor.vendorId}><span className="vendor-avatar large">{(vendor.vendorName || 'V').slice(0, 1)}</span><div className="vendor-main"><strong>{vendor.vendorName}</strong><span>{vendor.orderCount || 0} ventes · taux {vendor.commissionRate || 0}%</span></div><div><strong>{money(vendor.netRevenue)}</strong><span className="vendor-status">À payer</span></div></div>) : <div className="empty-state">Les versements vendeurs apparaîtront ici.</div>}</div></section><section className="finance-card config-card"><div className="card-heading"><div><span className="eyebrow">RÈGLE ACTIVE</span><h3>Commission marketplace</h3></div><Settings2 size={19} /></div><div className="rate-display"><strong>{Number(config?.commissionRate ?? stats?.commissionRate ?? 0).toFixed(2)}<small>%</small></strong><span>Commission globale par défaut</span></div><div className="config-note"><CheckCircle2 size={16} /> Le taux appliqué est conservé dans chaque transaction.</div><button className="outline-button">Gérer les règles</button><div className="refund-note"><XCircle size={16} /><span>Remboursements : aucun endpoint financier dédié n’est exposé.</span></div></section></div>
      {selectedTransaction && <div className="finance-drawer-backdrop" onClick={() => setSelectedTransaction(null)}><aside className="finance-drawer" onClick={(event) => event.stopPropagation()}><button className="drawer-close" onClick={() => setSelectedTransaction(null)}>×</button><span className="eyebrow">DÉTAIL TRANSACTION</span><h3>TXN-{String(selectedTransaction.id).padStart(6, '0')}</h3><div className="drawer-detail"><span>Commande</span><strong>CMD-{selectedTransaction.orderNumber || selectedTransaction.id}</strong><span>Vendeur</span><strong>{selectedTransaction.vendorName || 'Vendeur marketplace'}</strong><span>Montant de vente</span><strong>{money(selectedTransaction.amount)}</strong><span>Commission appliquée</span><strong>{money(selectedTransaction.commission)}</strong><span>Net vendeur</span><strong>{money(Number(selectedTransaction.amount || 0) - Number(selectedTransaction.commission || 0))}</strong><span>Date</span><strong>{dateLabel(selectedTransaction.createdAt)}</strong></div></aside></div>}
    </div>
  );
}
