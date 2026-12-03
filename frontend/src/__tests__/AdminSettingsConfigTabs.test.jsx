import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import AdminSettings from '../admin/pages/Settings/Settings.jsx';

describe('AdminSettings configuration tabs', () => {
  it('renders the Mawjoude configuration sections for general parameters, delivery rules, commissions, promotion parameters and notifications', () => {
    render(<AdminSettings />);

    expect(screen.getByText('Général')).toBeInTheDocument();
    expect(screen.getByText('Livraison')).toBeInTheDocument();
    expect(screen.getByText('Commissions')).toBeInTheDocument();
    expect(screen.getByText('Promotions')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
  });
});
