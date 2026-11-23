const orderService = require('../services/order.service');

/**
 * POST /api/orders
 * Place a new order
 */
const placeOrder = async (req, res, next) => {
  try {
    const {
      userId,
      user_id,
      addressId,
      address_id,
      shippingAddress,
      address,
      items,
      paymentMethod,
      payment_method,
    } = req.body;

    const resolvedUserId = req.user?.userId || userId || user_id;

    const order = await orderService.placeOrder({
      userId: resolvedUserId,
      addressId: addressId || address_id,
      shippingAddress: shippingAddress || address,
      items,
      paymentMethod: paymentMethod || payment_method || 'cod',
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/:id
 * Retrieve order details by ID
 */
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const resolvedUserId = req.user?.userId || req.query.userId || req.query.user_id;
    const order = await orderService.getOrderById(id, resolvedUserId);

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/user/:userId
 * GET /api/orders
 * Retrieve all orders placed by authenticated user
 */
const getUserOrders = async (req, res, next) => {
  try {
    const resolvedUserId = req.user?.userId || req.params.userId || req.query.userId;
    const orders = await orderService.getOrdersByUserId(resolvedUserId);

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/orders/:id/cancel
 * Cancel an order and restore stock
 */
const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const resolvedUserId = req.user?.userId || req.body.userId || req.body.user_id || req.query.userId;
    const updatedOrder = await orderService.cancelOrder(id, resolvedUserId);

    res.status(200).json({
      success: true,
      message: 'Order successfully cancelled and inventory restored',
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  placeOrder,
  getOrderById,
  getUserOrders,
  cancelOrder,
};
