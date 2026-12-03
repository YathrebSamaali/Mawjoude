// src/auth/pages/AdminLogin.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/hooks/useAuth';
import ERR from '../../shared/constants/errorMessages';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  Crown,
  Shield,
  CheckCircle
} from 'lucide-react';
import Button from '../../shared/components/ui/Button';
import Input from '../../shared/components/ui/Input';
import Card from '../../shared/components/ui/Card';
import Badge from '../../shared/components/ui/Badge';
import '../../shared/styles/theme.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isAdmin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [touched, setTouched] = useState({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isAuthenticated() && isAdmin()) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const validatePassword = (value) => Boolean(value && value.length >= 6);

  const getEmailError = () => {
    if (!touched.email) return '';
    if (!email) return 'Veuillez entrer votre adresse email';
    if (!validateEmail(email)) return 'Veuillez entrer une adresse email valide';
    return '';
  };

  const getPasswordError = () => {
    if (!touched.password) return '';
    if (!password) return 'Veuillez entrer votre mot de passe';
    if (!validatePassword(password)) return 'Le mot de passe doit contenir au moins 6 caractères';
    return '';
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setTouched({ email: true, password: true });

    const emailError = getEmailError();
    const passwordError = getPasswordError();

    if (emailError || passwordError) {
      return;
    }

    setLoading(true);
    try {
      const result = await login(email, password, { role: 'admin', rememberMe });
      if (result.success) {
        // Store refresh token if available
        if (result.refreshToken) {
          localStorage.setItem('adminRefreshToken', result.refreshToken);
        }
        setSuccess(true);
        setTimeout(() => navigate('/admin/dashboard', { replace: true }), 1000);
      } else {
        setError(result.error || ERR.INVALID_CREDENTIALS);
      }
    } catch (err) {
      setError(err.message || ERR.UNKNOWN_ERROR);
    } finally {
      setLoading(false);
    }
  };

  const emailError = getEmailError();
  const passwordError = getPasswordError();

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full p-8 text-center shadow-lg">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-success-50 text-success flex items-center justify-center">
              <CheckCircle size={32} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Connexion réussie !</h2>
          <p className="text-gray-600 mt-2">Redirection vers le tableau de bord...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="max-w-md w-full p-6 md:p-8 shadow-xl">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Connexion Admin</h2>
          <p className="text-gray-500 text-sm mt-2">Accédez à votre espace d'administration</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-danger-50 border border-danger text-danger text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Adresse email <span className="text-danger">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => handleBlur('email')}
              placeholder="admin@shopvista.com"
              disabled={loading}
              autoFocus
              className="form-control w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Mot de passe <span className="text-danger">*</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur('password')}
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={loading}
              className="form-control w-full"
            />
          </div>


          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? (
              <span className="spinner spinner-sm" />
            ) : (
              'Se connecter'
            )}
          </Button>
        </form>

      </Card>
    </div>
  );
}