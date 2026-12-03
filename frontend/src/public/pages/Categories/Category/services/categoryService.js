import realApiService from '../../../../../services/realApiService';

export const fetchCategoryPageData = async (categorySlug, subCategorySlug) => {
  const tree = await realApiService.getCategoryTree();
  const list = Array.isArray(tree) ? tree : tree?.items || [];
  const category = list.find((node) => node.slug === categorySlug) || null;
  const subcategories = category?.subCategories || [];

  return {
    category: category || { name: 'Catégorie', slug: categorySlug, description: 'Produits de cette catégorie' },
    subcategories,
  };
};

export const fetchCategoryProducts = async ({ categorySlug, subCategorySlug, page = 0, sortBy = 'featured', search = '', ...filters }) => {
  // Get category data to retrieve the actual ID
  const tree = await realApiService.getCategoryTree();
  const list = Array.isArray(tree) ? tree : tree?.items || [];
  const category = list.find((node) => node.slug === categorySlug) || null;

  // Get category ID
  const categoryId = category?.id;

  // If subcategory is selected, use subcategory ID instead
  let targetCategoryId = categoryId;
  if (subCategorySlug && category?.subCategories) {
    const subcategory = category.subCategories.find((sub) => sub.slug === subCategorySlug);
    if (subcategory) {
      targetCategoryId = subcategory.id;
    }
  }

  // Map sortBy to backend sort field and direction
  const sortMapping = {
    'featured': { sort: 'popularityScore', direction: 'DESC' },
    'price-asc': { sort: 'price', direction: 'ASC' },
    'price-desc': { sort: 'price', direction: 'DESC' },
    'newest': { sort: 'createdAt', direction: 'DESC' },
    'rating': { sort: 'ratingAvg', direction: 'DESC' },
  };
  const sortConfig = sortMapping[sortBy] || sortMapping['featured'];

  // Use the new category-based API endpoint that handles parent/subcategory logic
  // Backend will return: parent category products + all subcategory products if parent, or only subcategory products if subcategory
  const response = await realApiService.getProductsByCategoryId(targetCategoryId, page, 10, {
    search,
    ...filters,
    ...sortConfig,
  });
  const rawProducts = Array.isArray(response?.content) ? response.content : Array.isArray(response) ? response : [];
  const mappedProducts = rawProducts.map((product) => ({
    ...product,
    price: product.promotionPrice ?? product.price,
    originalPrice: product.promotionPrice ? product.price : product.originalPrice,
    discount: product.discountPercentage || 0,
    rating: product.ratingAvg ?? 0,
    reviews: product.ratingCount ?? 0,
    stock: product.stock ?? 0,
    badge: product.badge || null,
    badgeColor: product.badgeColor || null,
    thumbnailUrl: product.thumbnailUrl || product.imageUrl || product.image,
  }));
  return {
    products: mappedProducts,
    totalPages: response?.totalPages || 1,
    totalElements: response?.totalElements || response?.totalElementsCount || rawProducts.length,
  };
};

export const fetchRecommendedProducts = async (categorySlug, subCategorySlug) => {
  try {
    // Get category data to retrieve the actual ID
    const tree = await realApiService.getCategoryTree();
    const list = Array.isArray(tree) ? tree : tree?.items || [];
    const category = list.find((node) => node.slug === categorySlug) || null;
    const categoryId = category?.id;

    // If subcategory is selected, use subcategory ID instead
    let targetCategoryId = categoryId;
    if (subCategorySlug && category?.subCategories) {
      const subcategory = category.subCategories.find((sub) => sub.slug === subCategorySlug);
      if (subcategory) {
        targetCategoryId = subcategory.id;
      }
    }

    if (!targetCategoryId) {
      return { products: [] };
    }

    // Fetch products from the category with sorting by popularity
    const response = await realApiService.getProductsByCategoryId(targetCategoryId, 0, 4, {
      sort: 'popularityScore',
      direction: 'DESC'
    });

    const rawProducts = Array.isArray(response?.content) ? response.content : Array.isArray(response) ? response : [];
    const mappedProducts = rawProducts.map((product) => ({
      ...product,
      price: product.promotionPrice ?? product.price,
      originalPrice: product.promotionPrice ? product.price : product.originalPrice,
      discount: product.discountPercentage || 0,
      rating: product.ratingAvg ?? 0,
      reviews: product.ratingCount ?? 0,
      stock: product.stock ?? 0,
      badge: product.badge || null,
      badgeColor: product.badgeColor || null,
      thumbnailUrl: product.thumbnailUrl || product.imageUrl || product.image,
    }));

    return { products: mappedProducts };
  } catch (error) {
    console.error('Error fetching recommended products:', error);
    return { products: [] };
  }
};
