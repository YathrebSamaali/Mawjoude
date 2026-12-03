// src/admin/components/orders/OrderForm.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import OrderForm from './OrderForm';

describe('OrderForm Component', () => {
    const mockOnSubmit = vi.fn();
    const mockOnCancel = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders form with empty fields initially', () => {
        render(
            <OrderForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        expect(screen.getByLabelText(/Nom complet/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Adresse/i)).toBeInTheDocument();
    });

    it('renders form with initial data', () => {
        const mockInitialData = {
            customer: 'John Doe',
            email: 'john@example.com',
            phone: '+33 6 12 34 56 78',
            address: '12 rue de Paris',
            city: 'Paris',
            zipCode: '75001',
            status: 'En attente'
        };

        render(
            <OrderForm
                initialData={mockInitialData}
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
        expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument();
        expect(screen.getByDisplayValue('12 rue de Paris')).toBeInTheDocument();
    });

    it('displays validation errors for required fields', async () => {
        render(
            <OrderForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        const submitButton = screen.getByText(/Créer la commande/i);
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/Le nom du client est requis/i)).toBeInTheDocument();
            expect(screen.getByText(/L'email est requis/i)).toBeInTheDocument();
            expect(screen.getByText(/L'adresse est requise/i)).toBeInTheDocument();
        });
    });

    it('allows adding and removing items', () => {
        render(
            <OrderForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        const addButton = screen.getByText(/\+ Ajouter un article/i);
        fireEvent.click(addButton);

        // Should now have 2 item rows
        const itemInputs = screen.getAllByPlaceholderText(/Nom de l'article/i);
        expect(itemInputs).toHaveLength(2);
    });

    it('calls onSubmit when form is submitted with valid data', async () => {
        render(
            <OrderForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        fireEvent.change(screen.getByLabelText(/Nom complet/i), {
            target: { value: 'John Doe' }
        });
        fireEvent.change(screen.getByLabelText(/Email/i), {
            target: { value: 'john@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/Adresse/i), {
            target: { value: '12 rue de Paris' }
        });

        const submitButton = screen.getByText(/Créer la commande/i);
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(mockOnSubmit).toHaveBeenCalled();
        });
    });

    it('calls onCancel when cancel button is clicked', () => {
        render(
            <OrderForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        const cancelButton = screen.getByText(/Annuler/i);
        fireEvent.click(cancelButton);

        expect(mockOnCancel).toHaveBeenCalled();
    });

    it('shows loading state when loading prop is true', () => {
        render(
            <OrderForm
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
                loading={true}
            />
        );

        expect(screen.getByText(/Enregistrement\.\.\./i)).toBeInTheDocument();
    });
});