// src/auth/pages/ForgotPassword.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import apiClient from '../../shared/services/apiClient';
import Button from '../../shared/components/ui/Button';
import Input from '../../shared/components/ui/Input';
import Card from '../../shared/components/ui/Card';
import '../../shared/styles/theme.css';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState(false);

  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const emailError = touched && !validateEmail(email) ? 'Veuillez entrer une adresse email valide' : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTouched(true);

    if (!validateEmail(email)) {
      return;
    }

    setLoading(true);
    try {
      await apiClient.post('/auth/forgot-password', { email });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'envoi du lien');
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
          <h2 className="text-2xl font-bold text-gray-900">Email envoyé !</h2>
          <p className="text-gray-600">
            Un lien de réinitialisation a été envoyé à <strong>{email}</strong>.<br />
            Veuillez vérifier votre boîte mail (pensez à vérifier vos spams).
          </p>
          <Button variant="primary" className="mt-4" onClick={() => navigate('/login')}>
            Retour à la connexion
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="max-w-md w-full p-6 md:p-8 shadow-xl">
        <Button
          variant="ghost"
          size="sm"
          className="mb-6"
          onClick={() => navigate('/login')}
          icon={<ArrowLeft size={16} />}
        >
          Retour
        </Button>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">Mot de passe oublié</h2>
        <p className="text-gray-500 text-sm mb-6">
          Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-danger-50 border border-danger text-danger text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Adresse email</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="admin@entreprise.com"
              disabled={loading}
              autoFocus
              icon={<Mail size={18} />}
              error={emailError}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? 'Envoi...' : 'Envoyer le lien de réinitialisation'}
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