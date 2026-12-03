import { describe, expect, it } from 'vitest';
import { sortOrdersByOption } from './ordersSorting';

describe('sortOrdersByOption', () => {
  it('trie les commandes du plus récent au plus ancien', () => {
    const orders = [
      { id: '1', date: '2024-01-01' },
      { id: '2', date: '2024-03-01' },
      { id: '3', date: '2024-02-01' },
    ];

    const result = sortOrdersByOption(orders, 'date_desc');

    expect(result.map(order => order.id)).toEqual(['2', '3', '1']);
  });

  it('trie les commandes du moins cher au plus cher', () => {
    const orders = [
      { id: '1', total: '50.00€' },
      { id: '2', total: '10.00€' },
      { id: '3', total: '30.00€' },
    ];

    const result = sortOrdersByOption(orders, 'total_asc');

    expect(result.map(order => order.id)).toEqual(['2', '3', '1']);
  });
});
