import { describe, it, expect } from 'vitest';
import { paginateItems, buildCsvContent } from '../tableActions';

describe('tableActions', () => {
  it('paginates a list into the requested page', () => {
    const items = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];
    const result = paginateItems(items, 2, 2);

    expect(result.items).toHaveLength(2);
    expect(result.items[0].id).toBe(3);
    expect(result.totalPages).toBe(2);
    expect(result.hasPrev).toBe(true);
    expect(result.hasNext).toBe(false);
  });

  it('builds csv content from rows and headers', () => {
    const content = buildCsvContent(
      [{ name: 'Alice', email: 'alice@example.com' }],
      [{ key: 'name', label: 'Nom' }, { key: 'email', label: 'Email' }]
    );

    expect(content).toContain('Nom,Email');
    expect(content).toContain('Alice,alice@example.com');
  });
});
