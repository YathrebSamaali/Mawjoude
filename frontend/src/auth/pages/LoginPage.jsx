// src/auth/pages/LoginPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle, Store, User } from 'lucide-react';
import PublicLayout from '../../public/components/PublicLayout';
import { useAuth } from '../../shared/hooks/useAuth';

export default function LoginPage({ defaultRole = 'user' }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState(defaultRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(email, password, { role });
      if (res.success) {
        if (role === 'vendor') navigate('/vendor/dashboard', { replace: true });
        else navigate('/user/dashboard', { replace: true });
      } else {
        setError(res.error || 'Email ou mot de passe incorrect.');
      }
    } catch (err) {
      setError(err?.message || 'Erreur lors de la connexion.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoRole) => {
    setRole(demoRole);
    if (demoRole === 'vendor') {
      setEmail('atlas.tech@example.com');
      setPassword('password123');
    } else {
      setEmail('amine.tazi@example.com');
      setPassword('password123');
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-slate-900">Se connecter</h1>
            <p className="text-sm text-slate-500">Accédez à votre espace Mawjoud</p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setRole('user')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                role === 'user' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              <User size={15} /> Client
            </button>
            <button
              type="button"
              onClick={() => setRole('vendor')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                role === 'vendor' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              <Store size={15} /> Vendeur
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1">
                Adresse email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amine.tazi@example.com"
                className="form-control"
                required
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-1">
                Mot de passe
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-control"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark disabled:opacity-50"
            >
              <LogIn size={17} />
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Comptes démo :</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => fillDemo('user')} className="text-primary font-semibold hover:underline">
                  Client démo
                </button>
                <span>•</span>
                <button type="button" onClick={() => fillDemo('vendor')} className="text-primary font-semibold hover:underline">
                  Vendeur démo
                </button>
              </div>
            </div>
            <p className="text-center text-sm text-slate-600">
              Pas encore de compte ?{' '}
              <Link to="/register" className="text-primary font-semibold hover:underline">
                S'inscrire
              </Link>
            </p>
            <p className="text-center text-xs text-slate-400">
              <Link to="/admin/login" className="hover:text-slate-600">
                Accès Administrateur →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
