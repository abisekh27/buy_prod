import { apiRequest } from './api';

export const productService = {
  /**
   * Fetch active products for a specific category ID
   */
  async getProductsByCategory(categoryId) {
    if (!categoryId) return { products: [], category: null };
    const response = await apiRequest(`/categories/${categoryId}/products`);
    return {
      products: response.data || [],
      category: response.category || null,
      count: response.count || 0,
    };
  },
};
