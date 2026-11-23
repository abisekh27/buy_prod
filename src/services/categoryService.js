import { apiRequest } from './api';

export const categoryService = {
  /**
   * Fetch all active categories from backend
   */
  async getCategories() {
    const response = await apiRequest('/categories');
    return response.data || [];
  },

  /**
   * Fetch single category by ID
   */
  async getCategoryById(id) {
    const response = await apiRequest(`/categories/${id}`);
    return response.data;
  },
};
