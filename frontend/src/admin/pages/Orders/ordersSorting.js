export function sortOrdersByOption(orders = [], sortBy = 'date_desc') {
  const sorted = [...orders];

  switch (sortBy) {
    case 'date_asc':
      return sorted.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
    case 'total_desc':
      return sorted.sort((a, b) => parseFloat(b.total || 0) - parseFloat(a.total || 0));
    case 'total_asc':
      return sorted.sort((a, b) => parseFloat(a.total || 0) - parseFloat(b.total || 0));
    case 'date_desc':
    default:
      return sorted.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }
}
