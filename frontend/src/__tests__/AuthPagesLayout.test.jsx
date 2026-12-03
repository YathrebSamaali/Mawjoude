import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../auth/pages/LoginPage';
import RegisterPage from '../auth/pages/RegisterPage';
import { CartProvider } from '../shared/contexts/CartContext';
import { WishlistProvider } from '../shared/contexts/WishlistContext';

const mockLogin = vi.fn();
const mockIsAuthenticated = vi.fn(() => false);
const mockIsAdmin = vi.fn(() => false);

const renderPublicPage = (page) => render(
  <MemoryRouter>
    <CartProvider>
      <WishlistProvider>{page}</WishlistProvider>
    </CartProvider>
  </MemoryRouter>
);

vi.mock('../shared/hooks/useAuth', () => ({
  useAuth: () => ({
    login: mockLogin,
    isAuthenticated: mockIsAuthenticated,
    isAdmin: mockIsAdmin,
  }),
}));

describe('Authentication pages layout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAuthenticated.mockReturnValue(false);
    mockIsAdmin.mockReturnValue(false);
  });

  it('renders the public navigation and footer on the login page', () => {
    renderPublicPage(<LoginPage />);

    expect(screen.getAllByRole('link', { name: /produits/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /contact/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /s'inscrire/i })).toBeTruthy();
  });

  it('renders the public navigation and footer on the register page', () => {
    renderPublicPage(<RegisterPage />);

    expect(screen.getAllByRole('link', { name: /promotions/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /à propos/i }).length).toBeGreaterThan(0);
  });
});
