// src/admin/components/products/ProductForm.test.jsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import ProductForm from './ProductForm';

describe('ProductForm Component', () => {
    const mockCategories = [
        { id: 1, name: 'Électronique' },
        { id: 2, name: 'Mode' }
    ];

    const mockOnSubmit = vi.fn();
    const mockOnCancel = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders form with empty fields initially', () => {
        render(
            <ProductForm
                categories={mockCategories}
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        expect(screen.getByLabelText(/Nom du produit/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Marque/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Prix/i)).toBeInTheDocument();
    });

    it('displays validation errors for required fields', async () => {
        render(
            <ProductForm
                categories={mockCategories}
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        const submitButton = screen.getByText(/Créer/i);
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/Le nom est requis/i)).toBeInTheDocument();
        });
    });

    it('submits form with valid data', async () => {
        render(
            <ProductForm
                categories={mockCategories}
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        fireEvent.change(screen.getByLabelText(/Nom du produit/i), {
            target: { value: 'Test Product' }
        });
        fireEvent.change(screen.getByLabelText(/Marque/i), {
            target: { value: 'Test Brand' }
        });
        fireEvent.change(screen.getByLabelText(/Prix/i), {
            target: { value: '99.99' }
        });

        const submitButton = screen.getByText(/Créer/i);
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(mockOnSubmit).toHaveBeenCalled();
        });
    });

    it('populates form with existing product data when editing', () => {
        const existingProduct = {
            name: 'Existing Product',
            brand: 'Existing Brand',
            price: 149.99,
            stock: 10,
            categoryId: 1
        };

        render(
            <ProductForm
                categories={mockCategories}
                product={existingProduct}
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        expect(screen.getByLabelText(/Nom du produit/i)).toHaveValue('Existing Product');
        expect(screen.getByLabelText(/Marque/i)).toHaveValue('Existing Brand');
        expect(screen.getByLabelText(/Prix/i)).toHaveValue('149.99');
    });

    it('calls onCancel when cancel button is clicked', () => {
        render(
            <ProductForm
                categories={mockCategories}
                onSubmit={mockOnSubmit}
                onCancel={mockOnCancel}
            />
        );

        const cancelButton = screen.getByText(/Annuler/i);
        fireEvent.click(cancelButton);

        expect(mockOnCancel).toHaveBeenCalled();
    });
});