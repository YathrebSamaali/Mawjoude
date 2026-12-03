import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeAll, vi } from 'vitest';
import App from '../App';

beforeAll(() => {
  class MockIntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
});

describe('Application navigation and redirects', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    localStorage.clear();
  });

  it('renders the public home page and navigates to login', async () => {
    render(<App />);

    expect(screen.getByText(/Découvrez des produits/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Connexion/i }));

    await waitFor(() => {
      expect(screen.getAllByText(/Se connecter/i).length).toBeGreaterThan(0);
    });
  });

  it('redirects unauthenticated user routes to login without a blank screen', async () => {
    window.history.pushState({}, '', '/user/dashboard');
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText(/Se connecter/i).length).toBeGreaterThan(0);
    });
  });

  it('redirects unauthenticated admin routes to the admin login screen', async () => {
    window.history.pushState({}, '', '/admin/dashboard');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Connectez-vous à votre espace d'administration/i)).toBeInTheDocument();
    });
  });

  it('routes dashboard actions to existing user pages', async () => {
    localStorage.setItem('auth.user.token', 'fake-token');
    localStorage.setItem('auth.user.profile', JSON.stringify({
      id: 1,
      email: 'client@example.com',
      firstName: 'Ahmed',
      lastName: 'Ben Ali',
      role: 'USER',
    }));
    localStorage.setItem('auth.activeRole', 'USER');

    window.history.pushState({}, '', '/user/dashboard');
    render(<App />);

    expect(await screen.findByText(/Bonjour, Ahmed/i)).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Commander/i }));

    await waitFor(() => {
      expect(screen.getByText(/Nos Produits/i)).toBeInTheDocument();
    });
  });

  it('allows authenticated users to access the about page', async () => {
    localStorage.setItem('auth.user.token', 'fake-token');
    localStorage.setItem('auth.user.profile', JSON.stringify({
      id: 1,
      email: 'client@example.com',
      firstName: 'Ahmed',
      lastName: 'Ben Ali',
      role: 'USER',
    }));
    localStorage.setItem('auth.activeRole', 'USER');

    window.history.pushState({}, '', '/user/about');
    render(<App />);

    expect(await screen.findByText(/À propos/i)).toBeInTheDocument();
  });
});
