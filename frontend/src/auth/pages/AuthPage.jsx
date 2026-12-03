import React from 'react';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';

export default function AuthPage({ mode = 'login' }) {
  return mode === 'register' ? <RegisterPage /> : <LoginPage />;
}
