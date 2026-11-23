import { apiRequest } from './api';

export const cartService = {
  /**
   * Add a product to the authenticated user's cart
   */
  async addToCart(productId, quantity = 1) {
    const response = await apiRequest('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
    return response.data;
  },

  /**
   * Fetch current authenticated user's cart
   */
  async getCart() {
    const response = await apiRequest('/cart');
    return response.data;
  },

  /**
   * Update quantity of a product in the authenticated user's cart
   */
  async updateQuantity(productId, quantity) {
    const response = await apiRequest('/cart/update', {
      method: 'PUT',
      body: JSON.stringify({ productId, quantity }),
    });
    return response.data;
  },

  /**
   * Remove a single item from the cart by its cart item ID
   */
  async removeItem(itemId) {
    const response = await apiRequest(`/cart/item/${itemId}`, {
      method: 'DELETE',
    });
    return response.data;
  },
};
