// src/auth/pages/ForgotPasswordPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  Lock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import Header from '../../public/components/Header';
import Footer from '../../public/components/Footer';
import Button from '../../shared/components/ui/Button';
import Input from '../../shared/components/ui/Input';
import Card from '../../shared/components/ui/Card';
import Badge from '../../shared/components/ui/Badge';
import { API_ROOT_URL } from '../../shared/config/api';
import '../../shared/styles/theme.css';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: request code, 2: reset password
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email) {
      setError('Veuillez entrer votre email');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_ROOT_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setSuccess('Si votre email existe dans notre système, un code de vérification a été envoyé.');
        setStep(2);
      } else {
        setError(data.message || 'Erreur lors de l\'envoi du code');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!code || !newPassword || !confirmPassword) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (newPassword.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_ROOT_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setSuccess('Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter.');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(data.message || 'Erreur lors de la réinitialisation');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <main className="flex-grow bg-gradient-hero text-white flex items-center pt-16">
        <div className="container px-6">
          <div className="max-w-md mx-auto">
            <Card className="card card-md card-elevated hover:shadow-xl transition-all duration-300">
              <div className="card-header bg-white flex flex-col items-center">
                <Badge variant="light" className="bg-blue-50 text-blue-700 border-blue-200 mb-4">
                  <Lock size={16} className="mr-2" />
                  {step === 1 ? 'Étape 1/2' : 'Étape 2/2'}
                </Badge>
                <h2 className="card-title text-black">
                  {step === 1 ? 'Mot de passe oublié ?' : 'Réinitialiser le mot de passe'}
                </h2>
                <p className="card-subtitle text-black">
                  {step === 1 
                    ? 'Entrez votre email pour recevoir un code de vérification'
                    : 'Entrez le code reçu et votre nouveau mot de passe'}
                </p>
              </div>

              {error && (
                <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-red-50 text-red-700 text-xs md:text-sm text-center mb-4">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-green-50 text-green-700 text-xs md:text-sm text-center mb-4">
                  <CheckCircle size={16} />
                  <span>{success}</span>
                </div>
              )}

              {step === 1 ? (
                <form onSubmit={handleRequestCode} className="space-y-4">
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="vous@email.com"
                      icon={Mail}
                      disabled={loading}
                      autoFocus
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full rounded-xl"
                    disabled={loading}
                  >
                    {loading ? 'Envoi en cours...' : 'Envoyer le code'}
                    {!loading && <ArrowRight size={16} className="ml-2" />}
                  </Button>

                  <div className="text-center mt-4">
                    <Link to="/login" className="text-sm font-medium flex items-center justify-center gap-2" style={{ color: '#000000' }}>
                      <ArrowLeft size={14} />
                      Retour à la connexion
                    </Link>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="form-group">
                    <label className="form-label">Code de vérification</label>
                    <Input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="123456"
                      maxLength={6}
                      disabled={loading}
                      autoFocus
                    />
                    <p className="text-xs text-gray-500 mt-1">Entrez le code à 6 chiffres reçu par email</p>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nouveau mot de passe</label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={loading}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Confirmer le mot de passe</label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={loading}
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    className="w-full rounded-xl"
                    disabled={loading}
                  >
                    {loading ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
                    {!loading && <CheckCircle size={16} className="ml-2" />}
                  </Button>

                  <div className="text-center mt-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-sm font-medium flex items-center justify-center gap-2"
                      style={{ color: '#000000', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <ArrowLeft size={14} />
                      Changer l'email
                    </button>
                  </div>
                </form>
              )}
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
