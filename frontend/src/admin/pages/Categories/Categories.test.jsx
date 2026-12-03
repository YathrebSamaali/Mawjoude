// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mapCategoryToRow } from './categoriesMapper';
import { TruncatedTableCell } from './TruncatedTableCell';

describe('mapCategoryToRow', () => {
  it('maps backend category payload to admin row data', () => {
    const category = {
      id: 12,
      name: 'Électronique',
      slug: 'electronique',
      description: 'Produits high-tech',
      parentName: 'Informatique',
      active: true,
      createdAt: '2024-05-10T10:00:00',
    };

    expect(mapCategoryToRow(category)).toEqual({
      id: 12,
      backendId: 12,
      name: 'Électronique',
      slug: 'electronique',
      description: 'Produits high-tech',
      parentName: 'Informatique',
      status: 'Actif',
      active: true,
      createdAt: '2024-05-10',
    });
  });
});

describe('TruncatedTableCell', () => {
  it('renders a single-line truncated cell with a tooltip title', () => {
    const { getByText } = render(
      <TruncatedTableCell value="Catégorie très longue qui dépasse la largeur disponible" />
    );

    const element = getByText('Catégorie très longue qui dépasse la largeur disponible');

    expect(element).toHaveClass('table-cell-text');
    expect(element).toHaveAttribute('title', 'Catégorie très longue qui dépasse la largeur disponible');
  });
});
