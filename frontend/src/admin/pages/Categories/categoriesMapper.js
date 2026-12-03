import { formatDate } from '../../../shared/utils/dateUtils';

export const mapCategoryToRow = (category, allCategories = []) => ({
  id: category?.id ?? 0,
  backendId: category?.id ?? 0,
  name: category?.name || 'Sans nom',
  slug: category?.slug || '',
  description: category?.description || '',
  imageUrl: category?.imageUrl || '',
  parentId: category?.parentId ?? null,
  parentName: category?.parentName || '-',
  status: category?.active === false ? 'Inactif' : 'Actif',
  active: category?.active !== false,
  displayOrder: typeof category?.displayOrder === 'number' ? category.displayOrder : 0,
  productCount: typeof category?.productCount === 'number' ? category.productCount : 0,
  createdAt: category?.createdAt ? formatDate(category.createdAt, 'yyyy-MM-dd') : '--',
  subCategories: allCategories
    .filter(cat => cat?.parentId === category?.id)
    .map(cat => cat?.name || 'Sans nom')
    .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' })),
});

export default mapCategoryToRow;
