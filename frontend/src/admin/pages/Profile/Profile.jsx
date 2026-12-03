// src/admin/pages/Profile/Profile.jsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Mail, Phone, MapPin, Shield, Bell, Lock, Camera, Save, X } from 'lucide-react';
import { useAuth } from '../../../shared/hooks/useAuth';
import { API_ROOT_URL } from '../../../shared/config/api';
import './Profile.css';

export default function Profile() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || ''
  });
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Veuillez sélectionner une image');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('L\'image ne doit pas dépasser 5MB');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);

        const response = await fetch(`${API_ROOT_URL}/admin/auth/me/avatar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth.admin.token')}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de l\'upload de l\'avatar');
      }

      const result = await response.json();
      setFormData(prev => ({ ...prev, avatar: result.data?.avatar || result.data?.profileImage }));
      setSuccess('Avatar mis à jour avec succès');
    } catch (err) {
      console.error('Avatar upload error:', err);
      // Fallback to preview if upload fails
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
      setError('Upload échoué, affichage en mode preview');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
        const response = await fetch(`${API_ROOT_URL}/admin/auth/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth.admin.token')}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la mise à jour du profil');
      }

      const result = await response.json();
      setSuccess('Profil mis à jour avec succès');
      
      // Update user context with new data
      if (result.data) {
        // Update local user data if needed
      }
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour du profil');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout('admin');
  };

  return (
    <div className="profile-page">
      <div className="admin-header">
        <div className="admin-header-left">
          <div className="admin-title-icon">
            <User size={24} />
          </div>
          <div>
            <h1>Mon Profil</h1>
            <p>Gestion de votre compte administrateur</p>
          </div>
        </div>
      </div>

      <div className="profile-grid">
        <div className="profile-card">
          <div className="profile-avatar-section">
            <div className="avatar-wrapper">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="avatar-image" />
              ) : (
                <div className="avatar-placeholder">
                  <User size={48} />
                </div>
              )}
              <label className="avatar-upload">
                <Camera size={20} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            <div className="profile-name">
              <h2>{user?.name || 'Administrateur'}</h2>
              <p>{user?.email || 'admin@example.com'}</p>
            </div>
          </div>

          <div className="profile-stats">
            <div className="profile-stat">
              <Shield size={20} style={{ color: '#f7971e' }} />
              <div>
                <span className="stat-value">Administrateur</span>
                <span className="stat-label">Rôle</span>
              </div>
            </div>
            <div className="profile-stat">
              <Bell size={20} style={{ color: '#3b82f6' }} />
              <div>
                <span className="stat-value">Actif</span>
                <span className="stat-label">Statut</span>
              </div>
            </div>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            <Lock size={16} />
            Déconnexion
          </button>
        </div>

        <div className="profile-form-card">
          <h3>Informations Personnelles</h3>
          
          {success && (
            <div className="alert success">
              <span>{success}</span>
              <button onClick={() => setSuccess('')}>
                <X size={16} />
              </button>
            </div>
          )}

          {error && (
            <div className="alert error">
              <span>{error}</span>
              <button onClick={() => setError('')}>
                <X size={16} />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>
                  <User size={16} />
                  Prénom
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Votre prénom"
                />
              </div>
              <div className="form-group">
                <label>
                  <User size={16} />
                  Nom
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Votre nom"
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                <Mail size={16} />
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="votre@email.com"
              />
            </div>

            <div className="form-group">
              <label>
                <Phone size={16} />
                Téléphone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+33 1 23 45 67 89"
              />
            </div>

            <div className="form-group">
              <label>
                <MapPin size={16} />
                Localisation
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Paris, France"
              />
            </div>

            <div className="form-group">
              <label>Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Parlez-nous de vous..."
                rows={4}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={loading}>
                <Save size={16} />
                {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
