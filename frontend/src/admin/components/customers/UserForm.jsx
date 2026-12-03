// src/admin/components/customers/UserForm.jsx
import React, { useState } from 'react';
import { Save, User, Mail, Shield, Phone, AlertCircle, Eye, EyeOff, Lock } from 'lucide-react';
import './UserForm.css';
import { normalizePhoneNumber } from '../../pages/Customers/customersMapper';

export default function UserForm({ 
  initialData = null,
  onSubmit,
  onCancel,
  loading = false,
  mode = 'create'
}) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: normalizePhoneNumber(initialData?.phone || ''),
    role: initialData?.role || 'ROLE_USER',
    status: initialData?.status || 'Actif',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const roles = ['ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_USER'];
  const statuses = ['Actif', 'Inactif'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    const newValue = name === 'phone' ? normalizePhoneNumber(value) : value;
    setFormData(prev => ({ ...prev, [name]: newValue }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Le nom est requis';
    if (!formData.email.trim()) newErrors.email = 'L\'email est requis';
    if (!formData.email.includes('@')) newErrors.email = 'Email invalide';
    if (mode === 'create') {
      if (!formData.password) newErrors.password = 'Le mot de passe est requis';
      if (formData.password.length < 6) newErrors.password = 'Minimum 6 caractères';
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
      }
    }
    if (!formData.role) newErrors.role = 'Le rôle est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      const submitData = { ...formData };
      if (mode === 'create') {
        delete submitData.confirmPassword;
      } else {
        delete submitData.password;
        delete submitData.confirmPassword;
      }
      onSubmit?.(submitData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="user-form">
      <div className="form-grid">
        <div className="form-group full-width">
          <label>Nom complet <span className="required">*</span></label>
          <div className="input-wrapper">
            <User size={18} className="input-icon" />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ex: Jean Dupont"
              className={errors.name ? 'error' : ''}
            />
          </div>
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label>Email <span className="required">*</span></label>
          <div className="input-wrapper">
            <Mail size={18} className="input-icon" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="user@email.com"
              className={errors.email ? 'error' : ''}
            />
          </div>
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label>Téléphone</label>
          <div className="input-wrapper">
            <Phone size={18} className="input-icon" />
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+33 6 12 34 56 78"
            />
          </div>
        </div>

        <div className="form-group">
          <label>Rôle <span className="required">*</span></label>
          <div className="input-wrapper">
            <Shield size={18} className="input-icon" />
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className={errors.role ? 'error' : ''}
            >
              {roles.map(role => (
                <option key={role} value={role}>
                  {role.replace('ROLE_', '')}
                </option>
              ))}
            </select>
          </div>
          {errors.role && <span className="error-text">{errors.role}</span>}
        </div>

        <div className="form-group">
          <label>Statut</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {mode === 'create' && (
          <>
            <div className="form-group">
              <label>Mot de passe <span className="required">*</span></label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={errors.password ? 'error' : ''}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label>Confirmer le mot de passe <span className="required">*</span></label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={errors.confirmPassword ? 'error' : ''}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>
          </>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="btn-cancel" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn-submit" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" />
              Enregistrement...
            </>
          ) : (
            <>
              <Save size={18} />
              {mode === 'create' ? 'Créer l\'utilisateur' : 'Mettre à jour'}
            </>
          )}
        </button>
      </div>

      
    </form>
  );
}