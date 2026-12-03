// @vitest-environment jsdom
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mapCustomerToUser, mapUserToCustomer } from './customersMapper';
import Customers from './Customers';
import adminService from '../../../services/adminService';
import { ToastProvider } from '../../../shared/contexts/ToastContext';

vi.mock('../../../services/adminService', () => ({
  default: {
    getUsers: vi.fn(),
    activateUser: vi.fn(),
    deactivateUser: vi.fn(),
    deleteUser: vi.fn(),
    createUser: vi.fn(),
    updateUser: vi.fn(),
  },
}));

describe('mapUserToCustomer', () => {
  it('maps backend user payload to admin customer row', () => {
    const user = {
      id: 7,
      name: 'Alice Martin',
      email: 'alice@example.com',
      phoneNumber: '+33 6 11 22 33 44',
      profileImage: '/uploads/profiles/alice.jpg',
      createdAt: '2024-05-10T10:00:00',
    };

    expect(mapUserToCustomer(user)).toEqual(expect.objectContaining({
      id: 7,
      name: 'Alice Martin',
      email: 'alice@example.com',
      phone: '61122334',
      status: 'Actif',
      spent: expect.stringContaining('0,00'),
      joined: '2024-05-10',
      rating: 5,
      lastOrder: '-',
      profileImage: 'http://localhost:8080/uploads/profiles/alice.jpg',
    }));
  });

  it('normalizes phone numbers to 8 digits when mapping a customer payload', () => {
    const customer = {
      name: 'Alice Martin',
      email: 'alice@example.com',
      phone: '+216 12 345 678',
    };

    expect(mapCustomerToUser(customer).phoneNumber).toBe('12345678');
  });
});

describe('Customers admin page', () => {
  const renderWithProviders = (ui) => render(<ToastProvider>{ui}</ToastProvider>);

  beforeEach(() => {
    vi.clearAllMocks();
    adminService.getUsers.mockResolvedValue({
      items: Array.from({ length: 12 }, (_, index) => ({
        id: index + 1,
        name: `Client ${index + 1}`,
        email: `client${index + 1}@example.com`,
        phoneNumber: '+33600000000',
        createdAt: '2024-05-10T10:00:00',
      })),
    });
  });

  it('renders a customer profile image when the backend provides one', async () => {
    adminService.getUsers.mockResolvedValueOnce({
      items: [{
        id: 1,
        name: 'Alice Martin',
        email: 'alice@example.com',
        profileImage: '/uploads/profiles/alice.jpg',
        createdAt: '2024-05-10T10:00:00',
      }],
    });

    renderWithProviders(<Customers />);

    expect(await screen.findByRole('img', { name: 'Alice Martin' })).toHaveAttribute(
      'src',
      'http://localhost:8080/uploads/profiles/alice.jpg'
    );
  });

  it('renders pagination controls with a 5-items-per-page setting when more customers are loaded', async () => {
    renderWithProviders(<Customers />);

    await waitFor(() => expect(adminService.getUsers).toHaveBeenCalled());
    expect(await screen.findByText(/Affichage de 1-5 sur 12 éléments/i)).toBeTruthy();
  });

  it('opens the registration modal when the create customer action is clicked', async () => {
    renderWithProviders(<Customers />);

    await waitFor(() => expect(adminService.getUsers).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: /nouveau client/i }));

    expect(await screen.findByText('Créer un compte client')).toBeTruthy();
  });

  it('shows a two-step wizard for creating a customer', async () => {
    renderWithProviders(<Customers />);

    await waitFor(() => expect(adminService.getUsers).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: /nouveau client/i }));

    expect(await screen.findByText('Informations de base', { selector: '.wizard-step span' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /suivant/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /suivant/i }));

    expect(await screen.findByText('Adresse et coordonnées', { selector: '.wizard-step span' })).toBeTruthy();
  });

  it('renders the filter button and keeps it available as a control', async () => {
    renderWithProviders(<Customers />);

    await waitFor(() => expect(adminService.getUsers).toHaveBeenCalled());

    const filterButton = screen.getByRole('button', { name: /filtres/i });
    expect(filterButton).toBeInTheDocument();

    fireEvent.click(filterButton);
    expect(filterButton).toBeInTheDocument();
  });

  it('submits customer edits through the API and shows a success message', async () => {
    adminService.updateUser.mockResolvedValue({
      id: 1,
      name: 'Client 1 updated',
      email: 'updated@example.com',
      phoneNumber: '+33600000001',
      address: '1 rue de Paris',
      city: 'Paris',
      zipCode: '75000',
    });

    const { container } = renderWithProviders(<Customers />);

    await waitFor(() => expect(adminService.getUsers).toHaveBeenCalled());

    fireEvent.click(screen.getAllByTitle('Modifier')[0]);

    const nameInput = screen.getByDisplayValue('Client 1');
    const emailInput = screen.getByDisplayValue('client1@example.com');

    fireEvent.change(nameInput, { target: { value: 'Client 1 updated' } });
    fireEvent.change(emailInput, { target: { value: 'updated@example.com' } });

    fireEvent.click(screen.getByRole('button', { name: /suivant/i }));

    const phoneInput = screen.getByDisplayValue('60000000');
    const addressInput = container.querySelector('.modal-form textarea');

    fireEvent.change(phoneInput, { target: { value: '+3360000001' } });
    fireEvent.change(addressInput, { target: { value: '1 rue de Paris' } });

    fireEvent.click(screen.getByRole('button', { name: /enregistrer/i }));

    await waitFor(() => expect(adminService.updateUser).toHaveBeenCalled());
    expect(adminService.updateUser).toHaveBeenCalledWith(
      1,
      expect.objectContaining({
        name: 'Client 1 updated',
        email: 'updated@example.com',
        phoneNumber: '60000001',
        address: '1 rue de Paris',
      })
    );
    expect(await screen.findByText(/Client modifié avec succès/i)).toBeTruthy();
  });

  it('creates a customer through the API and refreshes the list', async () => {
    adminService.createUser.mockResolvedValue({
      id: 13,
      name: 'Nouveau client',
      email: 'nouveau@example.com',
      phoneNumber: '+33611111111',
      address: '2 rue de Lyon',
      city: 'Lyon',
      zipCode: '69000',
    });

    renderWithProviders(<Customers />);

    await waitFor(() => expect(adminService.getUsers).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: /nouveau client/i }));

    fireEvent.change(screen.getByPlaceholderText('Karim Trabelsi'), { target: { value: 'Nouveau client' } });
    fireEvent.change(screen.getByPlaceholderText('karim.trabelsi@gmail.com'), { target: { value: 'nouveau@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'motdepasse123' } });

    fireEvent.click(screen.getByRole('button', { name: /suivant/i }));

    fireEvent.change(screen.getByPlaceholderText('99234567'), { target: { value: '+3361111111' } });
    fireEvent.change(screen.getByPlaceholderText('15 Rue de la Libertés'), { target: { value: '2 rue de Lyon' } });
    fireEvent.change(screen.getByPlaceholderText('Tunis'), { target: { value: 'Lyon' } });
    fireEvent.change(screen.getByPlaceholderText('7500'), { target: { value: '69000' } } );

    fireEvent.click(screen.getByRole('button', { name: /créer le client/i }));

    await waitFor(() => expect(adminService.createUser).toHaveBeenCalled());
    expect(adminService.createUser).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Nouveau client',
      email: 'nouveau@example.com',
      password: 'motdepasse123',
      phoneNumber: '61111111',
      address: '2 rue de Lyon',
      city: 'Lyon',
      zipCode: '69000',
    }));
    await waitFor(() => expect(adminService.getUsers.mock.calls.length).toBeGreaterThanOrEqual(2));
    expect(await screen.findByText(/Client créé avec succès/i)).toBeTruthy();
  });
});
