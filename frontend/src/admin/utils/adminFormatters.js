export const formatCurrency = (value) => {
  if (value === null || value === undefined || value === '') {
    return 'Prix non disponible';
  }
  const amount = Number(value);
  if (isNaN(amount)) {
    return 'Prix non disponible';
  }
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const getInventoryStatus = (quantity, minStock = 5, maxStock = 100) => {
  if (quantity <= 0) return 'Rupture';
  if (quantity <= minStock) return 'Critique';
  if (maxStock && quantity > maxStock) return 'Surstock';
  return 'Suffisant';
};
