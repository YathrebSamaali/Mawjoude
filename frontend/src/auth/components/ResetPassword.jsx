// src/auth/pages/ResetPassword.jsx
import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import apiClient from '../../shared/services/apiClient';
import Button from '../../shared/components/ui/Button';
import Input from '../../shared/components/ui/Input';
import Card from '../../shared/components/ui/Card';
import '../../shared/styles/theme.css';

export default function ResetPassword() {
  const navigate = useNavigate();
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState({});

  const validatePassword = (value) => Boolean(value && value.length >= 6);
  const passwordsMatch = password === confirmPassword;

  const getPasswordError = () => {
    if (!touched.password) return '';
    if (!password) return 'Veuillez entrer un mot de passe';
    if (!validatePassword(password)) return 'Le mot de passe doit contenir au moins 6 caractères';
    return '';
  };

  const getConfirmError = () => {
    if (!touched.confirmPassword) return '';
    if (!confirmPassword) return 'Veuillez confirmer votre mot de passe';
    if (!passwordsMatch) return 'Les mots de passe ne correspondent pas';
    return '';
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTouched({ password: true, confirmPassword: true });

    const passwordError = getPasswordError();
    const confirmError = getConfirmError();

    if (passwordError || confirmError) {
      return;
    }

    setLoading(true);
    try {
      await apiClient.post('/auth/reset-password', { token, password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la réinitialisation');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full p-8 text-center shadow-lg">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-success-50 text-success flex items-center justify-center">
              <CheckCircle size={32} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Mot de passe réinitialisé !</h2>
          <p className="text-gray-600">
            Votre mot de passe a été modifié avec succès.<br />
            Vous allez être redirigé vers la page de connexion.
          </p>
          <Link to="/login" className="btn btn-primary mt-4">
            Se connecter
          </Link>
        </Card>
      </div>
    );
  }

  const passwordError = getPasswordError();
  const confirmError = getConfirmError();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="max-w-md w-full p-6 md:p-8 shadow-xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Nouveau mot de passe</h2>
        <p className="text-gray-500 text-sm mb-6">Veuillez entrer votre nouveau mot de passe.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-danger-50 border border-danger text-danger text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Nouveau mot de passe <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => handleBlur('password')}
                placeholder="••••••••"
                disabled={loading}
                autoFocus
                className="form-control pl-10 w-full pr-12"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors z-10"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Confirmer le mot de passe <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={() => handleBlur('confirmPassword')}
                placeholder="••••••••"
                disabled={loading}
                className="form-control pl-10 w-full pr-12"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors z-10"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
          </Button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500">
          <Link to="/login" className="text-primary hover:text-primary-dark">
            Retour à la connexion
          </Link>
        </div>
      </Card>
    </div>
  );
}