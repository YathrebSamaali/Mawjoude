// src/auth/pages/RegisterPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, AlertCircle } from 'lucide-react';
import PublicLayout from '../../public/components/PublicLayout';
import realApiService from '../../services/realApiService';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phoneNumber: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await realApiService.register({
        name: form.name,
        email: form.email,
        password: form.password,
        phoneNumber: form.phoneNumber,
        address: form.address,
      });
      if (res?.token) {
        localStorage.setItem('auth.user.token', res.token);
        if (res.user) {
          localStorage.setItem('auth.user.profile', JSON.stringify(res.user));
        }
        localStorage.setItem('auth.activeRole', 'user');
        navigate('/user/dashboard', { replace: true });
      } else {
        navigate('/login');
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Erreur lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-slate-900">Créer un compte</h1>
            <p className="text-sm text-slate-500">Rejoignez la marketplace Mawjoud</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 mb-1">
                Nom complet
              </label>
              <input
                id="reg-name"
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Jean Dupont"
                className="form-control"
                required
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1">
                Adresse email
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="jean@example.com"
                className="form-control"
                required
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1">
                Mot de passe
              </label>
              <input
                id="reg-password"
                type="password"
                value={form.password}
                onChange={handleChange('password')}
                placeholder="••••••••"
                className="form-control"
                required
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-sm font-medium text-slate-700 mb-1">
                Numéro de téléphone
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={form.phoneNumber}
                onChange={handleChange('phoneNumber')}
                placeholder="20123456"
                className="form-control"
                required
              />
            </div>

            <div>
              <label htmlFor="reg-address" className="block text-sm font-medium text-slate-700 mb-1">
                Adresse
              </label>
              <input
                id="reg-address"
                type="text"
                value={form.address}
                onChange={handleChange('address')}
                placeholder="123 Rue de Paris"
                className="form-control"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark disabled:opacity-50"
            >
              <UserPlus size={17} />
              {loading ? 'Inscription...' : "S'inscrire"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600">
            Déjà inscrit ?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
