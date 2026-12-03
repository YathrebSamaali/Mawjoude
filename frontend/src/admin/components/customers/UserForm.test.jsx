// src/admin/components/customers/UserForm.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import UserForm from './UserForm';

// Mock the normalizePhoneNumber function
vi.mock('../../pages/Customers/customersMapper', () => ({
    normalizePhoneNumber: (phone) => {
        if (!phone) return '';
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length === 10) {
            return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6, 8)} ${cleaned.slice(8)}`;
        }
        return phone;
    }
}));

describe('UserForm Component', () => {
    const mockOnSubmit = vi.fn();
    const mockOnCancel = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders form with empty fields initially', () => {
        render(
            <UserForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                mode="create"
            />
        );

        expect(screen.getByPlaceholderText(/Ex: Jean Dupont/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/user@email.com/i)).toBeInTheDocument();
    });

    it('renders form with initial data when editing', () => {
        const mockInitialData = {
            name: 'John Doe',
            email: 'john@example.com',
            phone: '06 12 34 56 78',
            role: 'ROLE_USER',
            status: 'Actif'
        };

        render(
            <UserForm
                initialData={mockInitialData}
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                mode="edit"
            />
        );

        expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
        expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument();
    });

    it('displays validation errors for required fields', async () => {
        render(
            <UserForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                mode="create"
            />
        );

        const submitButton = screen.getByText(/Créer l'utilisateur/i);
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/Le nom est requis/i)).toBeInTheDocument();
            expect(screen.getByText(/L'email est requis/i)).toBeInTheDocument();
        });
    });

    it('validates email format', async () => {
        render(
            <UserForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                mode="create"
            />
        );

        fireEvent.change(screen.getByPlaceholderText(/Ex: Jean Dupont/i), {
            target: { value: 'John Doe' }
        });
        fireEvent.change(screen.getByPlaceholderText(/user@email.com/i), {
            target: { value: 'invalid-email' }
        });

        const submitButton = screen.getByText(/Créer l'utilisateur/i);
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/Email invalide/i)).toBeInTheDocument();
        });
    });

    it('validates password in create mode', async () => {
        render(
            <UserForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                mode="create"
            />
        );

        fireEvent.change(screen.getByPlaceholderText(/Ex: Jean Dupont/i), {
            target: { value: 'John Doe' }
        });
        fireEvent.change(screen.getByPlaceholderText(/user@email.com/i), {
            target: { value: 'john@example.com' }
        });
        fireEvent.change(screen.getByPlaceholderText(/••••••••/), {
            target: { value: '123' }
        });

        const submitButton = screen.getByText(/Créer l'utilisateur/i);
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/Minimum 6 caractères/i)).toBeInTheDocument();
        });
    });

    it('calls onSubmit when form is submitted with valid data', async () => {
        render(
            <UserForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                mode="create"
            />
        );

        fireEvent.change(screen.getByPlaceholderText(/Ex: Jean Dupont/i), {
            target: { value: 'John Doe' }
        });
        fireEvent.change(screen.getByPlaceholderText(/user@email.com/i), {
            target: { value: 'john@example.com' }
        });
        fireEvent.change(screen.getByPlaceholderText(/••••••••/), {
            target: { value: 'password123' }
        });
        fireEvent.change(screen.getAllByPlaceholderText(/••••••••/)[1], {
            target: { value: 'password123' }
        });

        const submitButton = screen.getByText(/Créer l'utilisateur/i);
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(mockOnSubmit).toHaveBeenCalled();
        });
    });

    it('calls onCancel when cancel button is clicked', () => {
        render(
            <UserForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                mode="create"
            />
        );

        const cancelButton = screen.getByText(/Annuler/i);
        fireEvent.click(cancelButton);

        expect(mockOnCancel).toHaveBeenCalled();
    });

    it('does not show password fields in edit mode', () => {
        render(
            <UserForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                mode="edit"
            />
        );

        expect(screen.queryByPlaceholderText(/••••••••/)).not.toBeInTheDocument();
    });

    it('shows loading state when loading prop is true', () => {
        render(
            <UserForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                mode="create"
                loading={true}
            />
        );

        expect(screen.getByText(/Enregistrement\.\.\./i)).toBeInTheDocument();
    });
});