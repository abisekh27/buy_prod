const prisma = require('../config/prisma');
const orderRepository = require('../repositories/order.repository');
const userRepository = require('../repositories/user.repository');
const productRepository = require('../repositories/product.repository');
const cartRepository = require('../repositories/cart.repository');
const addressRepository = require('../repositories/address.repository');

const VALID_PAYMENT_METHODS = ['cod', 'upi', 'card', 'netbanking'];
const VALID_ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

/**
 * Place a new order
 */
const placeOrder = async ({
  userId,
  addressId,
  shippingAddress,
  items,
  paymentMethod = 'cod',
}) => {
  const parsedUserId = Number(userId);

  // 1. Validate User
  if (!parsedUserId || isNaN(parsedUserId) || parsedUserId <= 0) {
    const error = new Error('A valid user ID is required');
    error.statusCode = 400;
    throw error;
  }

  const user = await userRepository.getUserById(parsedUserId);
  if (!user) {
    const error = new Error(`User with ID ${parsedUserId} not found`);
    error.statusCode = 404;
    throw error;
  }

  // 2. Validate / Resolve Address
  let targetAddressId = addressId ? Number(addressId) : null;

  if (targetAddressId) {
    const existingAddress = await addressRepository.getAddressById(targetAddressId);
    if (!existingAddress) {
      const error = new Error(`Address with ID ${targetAddressId} not found`);
      error.statusCode = 404;
      throw error;
    }
  } else if (shippingAddress && typeof shippingAddress === 'object') {
    if (!shippingAddress.address || !shippingAddress.city || !shippingAddress.pincode) {
      const error = new Error('Shipping address must include address, city, and pincode');
      error.statusCode = 400;
      throw error;
    }
    const newAddress = await addressRepository.createAddress(parsedUserId, shippingAddress);
    targetAddressId = newAddress.id;
  } else {
    // Check if user has an existing saved address
    const savedAddresses = await addressRepository.getAddressesByUserId(parsedUserId);
    if (savedAddresses && savedAddresses.length > 0) {
      targetAddressId = savedAddresses[0].id;
    } else {
      const error = new Error('Shipping address is required to place an order');
      error.statusCode = 400;
      throw error;
    }
  }

  // 3. Resolve Items (Direct list or from Cart)
  let orderItemsToProcess = [];
  let isFromCart = false;
  let userCart = null;

  if (items && Array.isArray(items) && items.length > 0) {
    // Direct items provided
    for (const item of items) {
      const productId = Number(item.productId || item.product_id);
      const quantity = Number(item.quantity) || 1;

      if (!productId || isNaN(productId)) {
        const error = new Error('Each item must include a valid productId');
        error.statusCode = 400;
        throw error;
      }
      if (quantity <= 0) {
        const error = new Error('Item quantity must be greater than 0');
        error.statusCode = 400;
        throw error;
      }

      const product = await productRepository.getProductById(productId);
      if (!product) {
        const error = new Error(`Product with ID ${productId} not found`);
        error.statusCode = 404;
        throw error;
      }

      if (product.status !== 'active') {
        const error = new Error(`Product "${product.name}" is not active`);
        error.statusCode = 400;
        throw error;
      }

      if (product.stock !== null && product.stock < quantity) {
        const error = new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${quantity}`
        );
        error.statusCode = 400;
        throw error;
      }

      orderItemsToProcess.push({
        productId,
        quantity,
        price: product.price,
        product,
      });
    }
  } else {
    // Checkout user's cart
    userCart = await cartRepository.getCartByUserId(parsedUserId);
    if (!userCart || !userCart.cart_items || userCart.cart_items.length === 0) {
      const error = new Error('Cannot place order: Cart is empty');
      error.statusCode = 400;
      throw error;
    }

    isFromCart = true;

    for (const cartItem of userCart.cart_items) {
      const product = cartItem.products;

      if (!product || product.status !== 'active') {
        const error = new Error(`Product "${product?.name || cartItem.product_id}" is currently inactive`);
        error.statusCode = 400;
        throw error;
      }

      if (product.stock !== null && product.stock < cartItem.quantity) {
        const error = new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stock}, in cart: ${cartItem.quantity}`
        );
        error.statusCode = 400;
        throw error;
      }

      orderItemsToProcess.push({
        productId: product.id,
        quantity: cartItem.quantity,
        price: product.price,
        product,
      });
    }
  }

  // 4. Calculate total amount
  const totalAmount = orderItemsToProcess.reduce((sum, item) => {
    return sum + Number(item.price) * item.quantity;
  }, 0);

  // 5. Validate Payment Method
  const method = paymentMethod.toLowerCase();
  if (!VALID_PAYMENT_METHODS.includes(method)) {
    const error = new Error(
      `Invalid payment method. Allowed methods: ${VALID_PAYMENT_METHODS.join(', ')}`
    );
    error.statusCode = 400;
    throw error;
  }

  const paymentData = {
    paymentMethod: method,
    status: method === 'cod' ? 'pending' : 'success',
  };

  // 6. Execute Transaction
  const createdOrder = await prisma.$transaction(async (tx) => {
    // A. Decrement stock for each product
    for (const item of orderItemsToProcess) {
      await productRepository.decrementStock(item.productId, item.quantity, tx);
    }

    // B. Create order with nested order_items and payments
    const order = await orderRepository.createOrder(
      {
        userId: parsedUserId,
        addressId: targetAddressId,
        totalAmount,
        status: 'confirmed',
        items: orderItemsToProcess,
        paymentData,
      },
      tx
    );

    // C. If ordered from cart, clear cart_items
    if (isFromCart && userCart) {
      await cartRepository.clearCartItems(userCart.id, tx);
    }

    return order;
  });

  return createdOrder;
};

/**
 * Get an order by ID
 */
const getOrderById = async (orderId, userId = null) => {
  const parsedOrderId = Number(orderId);
  if (!parsedOrderId || isNaN(parsedOrderId) || parsedOrderId <= 0) {
    const error = new Error('Invalid order ID provided');
    error.statusCode = 400;
    throw error;
  }

  const order = await orderRepository.getOrderById(parsedOrderId);
  if (!order) {
    const error = new Error(`Order with ID ${orderId} not found`);
    error.statusCode = 404;
    throw error;
  }

  // If userId is provided, verify ownership
  if (userId && order.user_id !== Number(userId)) {
    const error = new Error('Access denied: You do not own this order');
    error.statusCode = 403;
    throw error;
  }

  return order;
};

/**
 * Get all orders for a specific user
 */
const getOrdersByUserId = async (userId) => {
  const parsedUserId = Number(userId);
  if (!parsedUserId || isNaN(parsedUserId) || parsedUserId <= 0) {
    const error = new Error('Invalid user ID provided');
    error.statusCode = 400;
    throw error;
  }

  const user = await userRepository.getUserById(parsedUserId);
  if (!user) {
    const error = new Error(`User with ID ${parsedUserId} not found`);
    error.statusCode = 404;
    throw error;
  }

  return orderRepository.getOrdersByUserId(parsedUserId);
};

/**
 * Cancel an order and restore product stock
 */
const cancelOrder = async (orderId, userId = null) => {
  const parsedOrderId = Number(orderId);
  const order = await orderRepository.getOrderById(parsedOrderId);

  if (!order) {
    const error = new Error(`Order with ID ${orderId} not found`);
    error.statusCode = 404;
    throw error;
  }

  if (userId && order.user_id !== Number(userId)) {
    const error = new Error('Access denied: You do not own this order');
    error.statusCode = 403;
    throw error;
  }

  if (['cancelled', 'shipped', 'delivered'].includes(order.status)) {
    const error = new Error(`Cannot cancel order with status "${order.status}"`);
    error.statusCode = 400;
    throw error;
  }

  // Restore product stock and cancel order in a transaction
  const updatedOrder = await prisma.$transaction(async (tx) => {
    // Restore stock for each item
    for (const item of order.order_items) {
      await productRepository.incrementStock(item.product_id, item.quantity, tx);
    }

    // Update status
    return orderRepository.updateOrderStatus(parsedOrderId, 'cancelled', tx);
  });

  return updatedOrder;
};

module.exports = {
  placeOrder,
  getOrderById,
  getOrdersByUserId,
  cancelOrder,
};
