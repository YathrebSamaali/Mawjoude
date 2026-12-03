import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../shared/contexts/AuthContext';
import realApiService from '../services/realApiService';

vi.mock('../services/realApiService', () => ({
  default: {
    login: vi.fn(),
    getCurrentUser: vi.fn(),
  },
}));

function AuthProbe() {
  const { login, logout, hasSession, activeRole, user } = useAuth();

  return (
    <div>
      <div data-testid="active-role">{activeRole ?? 'none'}</div>
      <div data-testid="current-user-role">{user?.role ?? 'none'}</div>
      <div data-testid="user-session">{String(hasSession('user'))}</div>
      <div data-testid="admin-session">{String(hasSession('admin'))}</div>
      <button onClick={() => login('user@example.com', 'password', { role: 'user' })}>login-user</button>
      <button onClick={() => login('admin@example.com', 'password', { role: 'admin' })}>login-admin</button>
      <button onClick={() => logout('user')}>logout-user</button>
      <button onClick={() => logout('admin')}>logout-admin</button>
    </div>
  );
}

describe('Auth session isolation', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
    realApiService.login.mockImplementation(async (_email, _password, options = {}) => {
      if (options.admin) {
        return { token: 'admin-token', user: { email: _email, role: 'ADMIN' } };
      }
      return { token: 'user-token', user: { email: _email, role: 'USER' } };
    });
  });

  it('keeps admin and user sessions independent across logout', async () => {
    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'login-user' }));
    await waitFor(() => expect(screen.getByTestId('active-role').textContent).toBe('user'));

    fireEvent.click(screen.getByRole('button', { name: 'login-admin' }));
    await waitFor(() => expect(screen.getByTestId('active-role').textContent).toBe('admin'));

    expect(screen.getByTestId('user-session').textContent).toBe('true');
    expect(screen.getByTestId('admin-session').textContent).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: 'logout-admin' }));
    await waitFor(() => expect(screen.getByTestId('admin-session').textContent).toBe('false'));

    expect(screen.getByTestId('user-session').textContent).toBe('true');
    expect(screen.getByTestId('active-role').textContent).toBe('user');
  });

  it('exposes authentication state per scope instead of a single shared boolean', async () => {
    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'login-user' }));
    await waitFor(() => expect(screen.getByTestId('active-role').textContent).toBe('user'));

    expect(screen.getByTestId('user-session').textContent).toBe('true');
    expect(screen.getByTestId('admin-session').textContent).toBe('false');
  });
});
