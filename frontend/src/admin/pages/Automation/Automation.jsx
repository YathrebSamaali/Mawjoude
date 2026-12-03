// src/admin/pages/Automation/Automation.jsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Workflow, Play, Pause, Trash2, Plus, RefreshCw,
  Clock, CheckCircle, XCircle, AlertCircle, Settings,
  Edit, Copy, ExternalLink, Zap, Calendar, BarChart3,
  ShoppingBag, Package, Users
} from 'lucide-react';
import { useToast } from '../../../shared/contexts/ToastContext';
import AdminHeader from '../../components/shared/AdminHeader';
import AdminToolbar from '../../components/shared/AdminToolbar';
import AdminButton from '../../components/shared/AdminButton';
import AdminCard from '../../components/shared/AdminCard';
import AdminEmptyState from '../../components/shared/AdminEmptyState';
import AdminLoading from '../../components/shared/AdminLoading';
import AdminConfirmDialog from '../../components/shared/AdminConfirmDialog';
import AdminStatusSwitch from '../../components/shared/AdminStatusSwitch';
import AdminNotes from '../../components/shared/AdminNotes';
import './Automation.css';

export default function Automation() {
  const { t } = useTranslation();
  const { toast } = useToast();
  
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, workflow: null });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Mock data - replace with actual n8n API calls
  const mockWorkflows = [
    {
      id: 1,
      name: 'Order Confirmation Email',
      description: 'Sends confirmation email when new order is placed',
      status: 'active',
      lastRun: '2024-08-23 14:30',
      nextRun: '2024-08-23 15:00',
      executions: 1245,
      trigger: 'webhook',
      category: 'orders'
    },
    {
      id: 2,
      name: 'Low Stock Alert',
      description: 'Notifies admin when product stock falls below threshold',
      status: 'active',
      lastRun: '2024-08-23 12:15',
      nextRun: '2024-08-23 18:00',
      executions: 89,
      trigger: 'schedule',
      category: 'inventory'
    },
    {
      id: 3,
      name: 'Customer Welcome Sequence',
      description: 'Sends welcome emails to new customers',
      status: 'inactive',
      lastRun: '2024-08-22 09:00',
      nextRun: null,
      executions: 456,
      trigger: 'webhook',
      category: 'customers'
    },
    {
      id: 4,
      name: 'Daily Sales Report',
      description: 'Generates and emails daily sales report',
      status: 'active',
      lastRun: '2024-08-23 08:00',
      nextRun: '2024-08-24 08:00',
      executions: 30,
      trigger: 'schedule',
      category: 'analytics'
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setWorkflows(mockWorkflows);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredWorkflows = workflows.filter(workflow => {
    const matchesSearch = workflow.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workflow.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || workflow.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleToggleStatus = (workflow) => {
    const newStatus = workflow.status === 'active' ? 'inactive' : 'active';
    setWorkflows(prev => prev.map(w => 
      w.id === workflow.id ? { ...w, status: newStatus } : w
    ));
    toast(`Workflow ${newStatus === 'active' ? 'activé' : 'désactivé'}`, 'success');
  };

  const handleDelete = (workflow) => {
    setConfirmDelete({ open: true, workflow });
  };

  const confirmDeleteWorkflow = () => {
    setWorkflows(prev => prev.filter(w => w.id !== confirmDelete.workflow.id));
    toast('Workflow supprimé', 'success');
    setConfirmDelete({ open: false, workflow: null });
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setWorkflows(mockWorkflows);
      setLoading(false);
      toast('Workflows rafraîchis', 'success');
    }, 500);
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'orders': return <ShoppingBag size={16} />;
      case 'inventory': return <Package size={16} />;
      case 'customers': return <Users size={16} />;
      case 'analytics': return <BarChart3 size={16} />;
      default: return <Workflow size={16} />;
    }
  };

  const getStatusBadge = (status) => (
    <span className={`automation-status-badge ${status}`}>
      {status === 'active' ? (
        <>
          <CheckCircle size={12} />
          Actif
        </>
      ) : (
        <>
          <XCircle size={12} />
          Inactif
        </>
      )}
    </span>
  );

  const getTriggerIcon = (trigger) => {
    switch (trigger) {
      case 'webhook': return <Zap size={14} />;
      case 'schedule': return <Calendar size={14} />;
      default: return <Clock size={14} />;
    }
  };

  return (
    <div className="automation-page">
      <AdminHeader
        title="Automatisation"
        description="Gérez vos workflows n8n et automatisations"
        icon={Workflow}
        actions={[
          {
            label: 'Actualiser',
            icon: <RefreshCw size={16} />,
            onClick: handleRefresh,
            className: 'btn-export',
          },
          {
            label: 'Nouveau Workflow',
            icon: <Plus size={16} />,
            onClick: () => setShowCreateModal(true),
            className: 'btn-primary',
          }
        ]}
      />

      <AdminNotes
        warning="Les workflows n8n permettent d'automatiser les processus métier. Configurez-les avec attention."
        variant="info"
      />

      <AdminToolbar
        searchPlaceholder="Rechercher un workflow..."
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        sortOptions={[
          { value: 'name', label: 'Nom (A-Z)' },
          { value: 'executions', label: 'Exécutions' },
          { value: 'lastRun', label: 'Dernière exécution' },
        ]}
        sortValue="name"
        onSortChange={() => {}}
        rightContent={
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actifs</option>
            <option value="inactive">Inactifs</option>
          </select>
        }
      />

      {loading ? (
        <AdminLoading message="Chargement des workflows..." />
      ) : filteredWorkflows.length === 0 ? (
        <AdminEmptyState
          icon="workflow"
          title="Aucun workflow"
          message="Créez votre premier workflow pour commencer l'automatisation"
        />
      ) : (
        <div className="automation-grid">
          {filteredWorkflows.map((workflow) => (
            <AdminCard key={workflow.id} className="workflow-card">
              <div className="workflow-card-header">
                <div className="workflow-icon">
                  {getCategoryIcon(workflow.category)}
                </div>
                <div className="workflow-status">
                  {getStatusBadge(workflow.status)}
                </div>
              </div>

              <div className="workflow-card-body">
                <h3 className="workflow-name">{workflow.name}</h3>
                <p className="workflow-description">{workflow.description}</p>

                <div className="workflow-meta">
                  <div className="meta-item">
                    <Clock size={14} />
                    <span>Dernière exécution: {workflow.lastRun}</span>
                  </div>
                  {workflow.nextRun && (
                    <div className="meta-item">
                      <Calendar size={14} />
                      <span>Prochaine: {workflow.nextRun}</span>
                    </div>
                  )}
                  <div className="meta-item">
                    <BarChart3 size={14} />
                    <span>{workflow.executions} exécutions</span>
                  </div>
                  <div className="meta-item">
                    {getTriggerIcon(workflow.trigger)}
                    <span className="trigger-label">{workflow.trigger}</span>
                  </div>
                </div>
              </div>

              <div className="workflow-card-footer">
                <div className="workflow-actions">
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    icon={<Edit size={14} />}
                    onClick={() => setSelectedWorkflow(workflow)}
                  >
                    Modifier
                  </AdminButton>
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    icon={<ExternalLink size={14} />}
                    onClick={() => window.open('https://n8n.example.com', '_blank')}
                  >
                    Ouvrir n8n
                  </AdminButton>
                  <AdminButton
                    variant="danger"
                    size="sm"
                    icon={<Trash2 size={14} />}
                    onClick={() => handleDelete(workflow)}
                  >
                    Supprimer
                  </AdminButton>
                </div>
                <AdminStatusSwitch
                  checked={workflow.status === 'active'}
                  onChange={() => handleToggleStatus(workflow)}
                  size="sm"
                />
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <AdminConfirmDialog
        isOpen={confirmDelete.open}
        title="Supprimer le workflow"
        message={`Êtes-vous sûr de vouloir supprimer le workflow "${confirmDelete.workflow?.name}" ?`}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
        onConfirm={confirmDeleteWorkflow}
        onCancel={() => setConfirmDelete({ open: false, workflow: null })}
      />
    </div>
  );
}
