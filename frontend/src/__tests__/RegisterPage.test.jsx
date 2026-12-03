import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RegisterPage from '../auth/pages/RegisterPage';
import { AuthProvider } from '../shared/contexts/AuthContext';
import realApiService from '../services/realApiService';

vi.mock('../services/realApiService', () => ({
  default: {
    register: vi.fn(),
    login: vi.fn(),
  },
}));

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    realApiService.register.mockResolvedValue({ success: true });
    realApiService.login.mockResolvedValue({ token: 'token', user: { email: 'user@example.com', role: 'USER' } });
  });

  it('submits all backend fields during user registration', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/nom complet/i), { target: { value: 'Jean Dupont' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'jean@example.com' } });
    fireEvent.change(screen.getByLabelText(/^mot de passe/i), { target: { value: 'secret123' } });
    fireEvent.change(screen.getByLabelText(/numéro de téléphone/i), { target: { value: '20123456' } });
    fireEvent.change(screen.getByLabelText(/^adresse$/i), { target: { value: '123 Rue de Paris' } });

    fireEvent.click(screen.getByRole('button', { name: /s'inscrire/i }));

    await waitFor(() => {
      expect(realApiService.register).toHaveBeenCalledWith({
        name: 'Jean Dupont',
        email: 'jean@example.com',
        password: 'secret123',
        phoneNumber: '20123456',
        address: '123 Rue de Paris',
      });
    });
  });
});
