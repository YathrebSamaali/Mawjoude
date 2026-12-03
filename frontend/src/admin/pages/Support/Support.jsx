// src/admin/pages/Support/Support.jsx
import React, { useState } from 'react';
import { 
  HelpCircle, MessageCircle, Mail, Phone, Clock, 
  CheckCircle, AlertCircle, Send, Search,
  MoreVertical, Eye, Check, X, User, Calendar,
  Tag, Flag, Filter
} from 'lucide-react';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminFilterButton from '../../components/shared/AdminFilterButton';
import AdminFilterPanel from '../../components/shared/AdminFilterPanel';
import './Support.css';

export default function Support() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [sortBy, setSortBy] = useState('date');
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const stats = [
    { title: 'Tickets ouverts', value: '8', icon: <MessageCircle size={22} />, color: 'blue', change: '+2' },
    { title: 'En cours', value: '3', icon: <Clock size={22} />, color: 'orange', change: '+1' },
    { title: 'Résolus', value: '24', icon: <CheckCircle size={22} />, color: 'emerald', change: '+5' },
    { title: 'Temps moyen', value: '2.5h', icon: <Clock size={22} />, color: 'purple', change: '-0.5h' },
  ];

  const [tickets] = useState([
    { 
      id: 'T-001', 
      subject: 'Problème de connexion à l\'admin', 
      status: 'En cours', 
      priority: 'Haute',
      date: '2024-01-15',
      messages: 3,
      customer: 'Jean Dupont',
      email: 'jean@example.com',
      category: 'Technique',
      lastUpdate: '2024-01-15 14:30'
    },
    { 
      id: 'T-002', 
      subject: 'Bug sur la page produit', 
      status: 'Résolu', 
      priority: 'Moyenne',
      date: '2024-01-14',
      messages: 5,
      customer: 'Marie Martin',
      email: 'marie@example.com',
      category: 'Bug',
      lastUpdate: '2024-01-14 16:20'
    },
    { 
      id: 'T-003', 
      subject: 'Demande d\'information sur les tarifs', 
      status: 'Ouvert', 
      priority: 'Basse',
      date: '2024-01-13',
      messages: 1,
      customer: 'Pierre Durand',
      email: 'pierre@example.com',
      category: 'Information',
      lastUpdate: '2024-01-13 09:15'
    },
    { 
      id: 'T-004', 
      subject: 'Problème de paiement', 
      status: 'En cours', 
      priority: 'Haute',
      date: '2024-01-12',
      messages: 4,
      customer: 'Sophie Bernard',
      email: 'sophie@example.com',
      category: 'Paiement',
      lastUpdate: '2024-01-12 11:45'
    },
    { 
      id: 'T-005', 
      subject: 'Demande de fonctionnalité', 
      status: 'Fermé', 
      priority: 'Basse',
      date: '2024-01-11',
      messages: 2,
      customer: 'Lucas Petit',
      email: 'lucas@example.com',
      category: 'Fonctionnalité',
      lastUpdate: '2024-01-11 13:00'
    },
  ]);

  const getStatusBadge = (status) => {
    const configs = {
      'Ouvert': { className: 'status-open', icon: <AlertCircle size={12} /> },
      'En cours': { className: 'status-progress', icon: <Clock size={12} /> },
      'Résolu': { className: 'status-resolved', icon: <CheckCircle size={12} /> },
      'Fermé': { className: 'status-closed', icon: <X size={12} /> },
    };
    const config = configs[status] || configs['Ouvert'];
    return (
      <span className={`ticket-status ${config.className}`}>
        {config.icon}
        {status}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      'Haute': 'priority-high',
      'Moyenne': 'priority-medium',
      'Basse': 'priority-low',
    };
    return <span className={`priority-badge ${colors[priority]}`}>{priority}</span>;
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          ticket.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          ticket.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || ticket.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="support-page">
      {/* ===== HEADER ===== */}
      <AdminHeader
        title="Support"
        description="Gérez les tickets de support et les demandes d'assistance"
        icon={HelpCircle}
        actions={[
          {
            label: 'Nouveau ticket',
            icon: <Send size={16} />,
            onClick: () => {},
            className: 'btn-primary',
          },
        ]}
      />

      {/* ===== TOOLBAR ===== */}
      <AdminToolbar
        searchPlaceholder="Rechercher un ticket..."
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterButton={
          <AdminFilterButton
            activeFilterCount={
              (filterStatus !== 'all' ? 1 : 0) +
              (filterPriority !== 'all' ? 1 : 0)
            }
            onClick={() => setShowFilterPanel(true)}
            isActive={filterStatus !== 'all' || filterPriority !== 'all'}
          />
        }
        sortOptions={[
          { value: 'date', label: 'Date (récent)' },
          { value: 'date_desc', label: 'Date (ancien)' },
          { value: 'priority', label: 'Priorité (haute)' },
          { value: 'priority_desc', label: 'Priorité (basse)' },
          { value: 'status', label: 'Statut' },
          { value: 'subject', label: 'Sujet (A-Z)' },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        rightContent={
          <div className="pagination-info">
            <span>{filteredTickets.length}</span>
            <span>tickets</span>
          </div>
        }
      />

      <AdminFilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        onApply={(values) => {
          if (values.status) setFilterStatus(values.status);
          if (values.priority) setFilterPriority(values.priority);
        }}
        onReset={() => {
          setFilterStatus('all');
          setFilterPriority('all');
        }}
        filters={[
          {
            key: 'status',
            label: 'Statut',
            type: 'select',
            options: [
              { value: 'all', label: 'Tous les statuts' },
              { value: 'open', label: 'Ouverts' },
              { value: 'in_progress', label: 'En cours' },
              { value: 'resolved', label: 'Résolus' },
              { value: 'closed', label: 'Fermés' }
            ],
            placeholder: 'Tous les statuts'
          },
          {
            key: 'priority',
            label: 'Priorité',
            type: 'select',
            options: [
              { value: 'all', label: 'Toutes les priorités' },
              { value: 'low', label: 'Basse' },
              { value: 'medium', label: 'Moyenne' },
              { value: 'high', label: 'Haute' },
              { value: 'urgent', label: 'Urgente' }
            ],
            placeholder: 'Toutes les priorités'
          }
        ]}
        title="Filtrer les tickets"
      />

      {/* ===== STATS ===== */}
      <div className="support-stats">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>
            <div className="stat-info">
              <p className="stat-value">{stat.value}</p>
              <p className="stat-label">{stat.title}</p>
              <span className={`stat-change ${stat.change.startsWith('+') ? 'up' : 'down'}`}>
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ===== TABLE CARD ===== */}
      <div className="support-table-card">
        <div className="table-card-header">
          <div className="table-card-title">
            <MessageCircle size={18} className="title-icon" />
            <h2>Tickets de support</h2>
            <span className="ticket-count">{filteredTickets.length} tickets</span>
          </div>
          <div className="table-card-actions">
            <div className="filter-group">
              <Filter size={16} />
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="all">Tous les statuts</option>
                <option value="Ouvert">Ouvert</option>
                <option value="En cours">En cours</option>
                <option value="Résolu">Résolu</option>
                <option value="Fermé">Fermé</option>
              </select>
            </div>
            <div className="filter-group">
              <Flag size={16} />  {/* ✅ Remplacer Priority par Flag */}
              <select 
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="filter-select"
              >
                <option value="all">Toutes les priorités</option>
                <option value="Haute">Haute</option>
                <option value="Moyenne">Moyenne</option>
                <option value="Basse">Basse</option>
              </select>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="table-search">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un ticket..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button className="search-clear" onClick={() => setSearchTerm('')}>
                ✕
              </button>
            )}
          </div>
          <div className="search-hint">
            <Clock size={14} />
            <span>Dernière mise à jour : aujourd'hui</span>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table className="support-table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Sujet</th>
                <th>Client</th>
                <th>Statut</th>
                <th>Priorité</th>
                <th>Date</th>
                <th className="actions-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id} className="ticket-row">
                  <td>
                    <span className="ticket-id">{ticket.id}</span>
                  </td>
                  <td>
                    <div className="ticket-subject">
                      <span>{ticket.subject}</span>
                      <span className="ticket-category">{ticket.category}</span>
                    </div>
                  </td>
                  <td>
                    <div className="customer-cell">
                      <div className="customer-avatar">
                        {ticket.customer.charAt(0)}
                      </div>
                      <div>
                        <p className="customer-name">{ticket.customer}</p>
                        <span className="customer-email">{ticket.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    {getStatusBadge(ticket.status)}
                  </td>
                  <td>
                    {getPriorityBadge(ticket.priority)}
                  </td>
                  <td>
                    <span className="ticket-date">{ticket.date}</span>
                    <span className="ticket-messages">{ticket.messages} messages</span>
                  </td>
                  <td>
                    <div className="ticket-actions">
                      <button className="action-btn view" title="Voir">
                        <Eye size={16} className="view-icon" />
                      </button>
                      <button className="action-btn resolve" title="Résoudre">
                        <Check size={16} />
                      </button>
                      <button className="action-btn more" title="Plus">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="table-footer">
          <div className="table-footer-info">
            <span>Affichage de <strong>{filteredTickets.length}</strong> tickets</span>
            <span className="footer-separator">•</span>
            <span>Total <strong>{tickets.length}</strong> tickets</span>
            <span className="footer-separator">•</span>
            <span className="footer-stats">
              <span className="footer-stat open">● {tickets.filter(t => t.status === 'Ouvert').length} ouverts</span>
              <span className="footer-stat progress">● {tickets.filter(t => t.status === 'En cours').length} en cours</span>
              <span className="footer-stat resolved">● {tickets.filter(t => t.status === 'Résolu').length} résolus</span>
            </span>
          </div>
          <div className="table-footer-actions">
            <button className="footer-btn" disabled>Précédent</button>
            <button className="footer-btn active">1</button>
            <button className="footer-btn">2</button>
            <button className="footer-btn">3</button>
            <button className="footer-btn">Suivant</button>
          </div>
        </div>
      </div>
    </div>
  );
}