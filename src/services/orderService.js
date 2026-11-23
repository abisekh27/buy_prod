import { apiRequest } from './api';

export const orderService = {
  /**
   * Place a new order from current cart or specified items
   */
  async placeOrder({ addressId, shippingAddress, paymentMethod = 'cod', items } = {}) {
    const payload = {
      paymentMethod,
    };

    if (addressId) payload.addressId = addressId;
    if (shippingAddress) payload.shippingAddress = shippingAddress;
    if (items) payload.items = items;

    const response = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    return response.data;
  },

  /**
   * Retrieve all orders placed by the current authenticated user
   */
  async getMyOrders() {
    const response = await apiRequest('/orders');
    return response.data || [];
  },

  /**
   * Retrieve detailed information for a single order
   */
  async getOrderById(orderId) {
    const response = await apiRequest(`/orders/${orderId}`);
    return response.data;
  },

  /**
   * Cancel an order and restore stock
   */
  async cancelOrder(orderId) {
    const response = await apiRequest(`/orders/${orderId}/cancel`, {
      method: 'PATCH',
    });
    return response.data;
  },
};
