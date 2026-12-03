// src/admin/hooks/useAdminError.js
import { useState, useCallback, useEffect } from 'react';

export function useAdminError() {
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Gestion des erreurs générales
  const handleError = useCallback((err) => {
    const message = err?.message || err?.response?.data?.message || 'Une erreur est survenue';
    setError(message);
    setFeedback({ type: 'error', message });
    
    // Auto-clear après 5 secondes
    const timer = setTimeout(() => {
      setError(null);
      setFeedback({ type: '', message: '' });
    }, 5000);
    
    return () => clearTimeout(timer);
  }, []);

  // Gestion des erreurs de formulaire
  const handleFormError = useCallback((message) => {
    setFormError(message);
    setFeedback({ type: 'error', message });
    
    // Auto-clear après 5 secondes
    const timer = setTimeout(() => {
      setFormError(null);
      setFeedback({ type: '', message: '' });
    }, 5000);
    
    return () => clearTimeout(timer);
  }, []);

  // Gestion des messages de succès
  const handleSuccess = useCallback((message) => {
    setSuccessMessage(message);
    setFeedback({ type: 'success', message });
    
    // Auto-clear après 4 secondes
    const timer = setTimeout(() => {
      setSuccessMessage(null);
      setFeedback({ type: '', message: '' });
    }, 4000);
    
    return () => clearTimeout(timer);
  }, []);

  // Clear manuel de tous les messages
  const clearAll = useCallback(() => {
    setError(null);
    setFormError(null);
    setSuccessMessage(null);
    setFeedback({ type: '', message: '' });
  }, []);

  // Clear manuel d'un type spécifique
  const clearError = useCallback(() => {
    setError(null);
    setFeedback(prev => prev.type === 'error' ? { type: '', message: '' } : prev);
  }, []);

  const clearFormError = useCallback(() => {
    setFormError(null);
    setFeedback(prev => prev.type === 'error' ? { type: '', message: '' } : prev);
  }, []);

  const clearSuccess = useCallback(() => {
    setSuccessMessage(null);
    setFeedback(prev => prev.type === 'success' ? { type: '', message: '' } : prev);
  }, []);

  return {
    error,
    formError,
    successMessage,
    feedback,
    handleError,
    handleFormError,
    handleSuccess,
    clearAll,
    clearError,
    clearFormError,
    clearSuccess,
    setError,
    setFormError,
    setSuccessMessage,
    setFeedback,
  };
}

export default useAdminError;
