const cartRepository = require('../repositories/cart.repository');
const userRepository = require('../repositories/user.repository');
const productRepository = require('../repositories/product.repository');
const prisma = require('../config/prisma');

/**
 * Add product to user's cart (or increment quantity if already present)
 */
const addToCart = async ({ userId, productId, quantity = 1 }) => {
  const parsedUserId = Number(userId);
  const parsedProductId = Number(productId);
  const parsedQuantity = Number(quantity);

  if (!parsedUserId || isNaN(parsedUserId) || parsedUserId <= 0) {
    const error = new Error('A valid user ID is required');
    error.statusCode = 400;
    throw error;
  }

  if (!parsedProductId || isNaN(parsedProductId) || parsedProductId <= 0) {
    const error = new Error('A valid product ID is required');
    error.statusCode = 400;
    throw error;
  }

  if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
    const error = new Error('Quantity must be an integer greater than 0');
    error.statusCode = 400;
    throw error;
  }

  // 1. Verify user exists
  const user = await userRepository.getUserById(parsedUserId);
  if (!user) {
    const error = new Error(`User with ID ${parsedUserId} not found`);
    error.statusCode = 404;
    throw error;
  }

  // 2. Verify product exists
  const product = await productRepository.getProductById(parsedProductId);
  if (!product) {
    const error = new Error(`Product with ID ${parsedProductId} not found`);
    error.statusCode = 404;
    throw error;
  }

  if (product.status !== 'active') {
    const error = new Error(`Product "${product.name}" is currently inactive`);
    error.statusCode = 400;
    throw error;
  }

  // 3. Find or create cart for this user
  let cart = await cartRepository.findCartByUserId(parsedUserId);
  if (!cart) {
    cart = await cartRepository.createCart(parsedUserId);
  }

  // 4. Check if item already exists in cart
  const existingCartItem = await cartRepository.findCartItem(cart.id, parsedProductId);

  let cartItem;
  if (existingCartItem) {
    const newQuantity = existingCartItem.quantity + parsedQuantity;

    if (product.stock !== null && newQuantity > product.stock) {
      const error = new Error(
        `Cannot add ${parsedQuantity} more. Total quantity (${newQuantity}) exceeds available stock of ${product.stock}`
      );
      error.statusCode = 400;
      throw error;
    }

    cartItem = await cartRepository.updateCartItemQuantity(existingCartItem.id, newQuantity);
  } else {
    if (product.stock !== null && parsedQuantity > product.stock) {
      const error = new Error(
        `Requested quantity (${parsedQuantity}) exceeds available stock of ${product.stock}`
      );
      error.statusCode = 400;
      throw error;
    }

    cartItem = await cartRepository.addCartItem(cart.id, parsedProductId, parsedQuantity);
  }

  // 5. Return updated cart details
  const updatedCart = await cartRepository.getCartByUserId(parsedUserId);

  return {
    cartId: cart.id,
    userId: user.id,
    user: user,
    addedItem: cartItem,
    cart: updatedCart,
  };
};

/**
 * Set exact quantity for a product in user's cart (removes if quantity <= 0)
 */
const updateItemQuantity = async ({ userId, productId, quantity }) => {
  const parsedUserId = Number(userId);
  const parsedProductId = Number(productId);
  const parsedQuantity = Number(quantity);

  const cart = await cartRepository.findCartByUserId(parsedUserId);
  if (!cart) {
    const error = new Error('Cart not found');
    error.statusCode = 404;
    throw error;
  }

  const existingItem = await cartRepository.findCartItem(cart.id, parsedProductId);
  if (!existingItem) {
    if (parsedQuantity > 0) {
      return addToCart({ userId: parsedUserId, productId: parsedProductId, quantity: parsedQuantity });
    }
    const updatedCart = await cartRepository.getCartByUserId(parsedUserId);
    return { cart: updatedCart };
  }

  if (parsedQuantity <= 0) {
    await cartRepository.deleteCartItem(existingItem.id);
  } else {
    const product = await productRepository.getProductById(parsedProductId);
    if (product && product.stock !== null && parsedQuantity > product.stock) {
      const error = new Error(`Quantity exceeds available stock of ${product.stock}`);
      error.statusCode = 400;
      throw error;
    }
    await cartRepository.updateCartItemQuantity(existingItem.id, parsedQuantity);
  }

  const updatedCart = await cartRepository.getCartByUserId(parsedUserId);
  return { cart: updatedCart };
};

/**
 * Remove a single item from cart by cart item ID
 */
const removeCartItem = async ({ userId, itemId }) => {
  const parsedUserId = Number(userId);
  const parsedItemId = Number(itemId);

  const item = await prisma.cart_items.findUnique({
    where: { id: parsedItemId },
    include: { carts: true },
  });

  if (!item || item.carts.user_id !== parsedUserId) {
    const error = new Error('Cart item not found');
    error.statusCode = 404;
    throw error;
  }

  await cartRepository.deleteCartItem(parsedItemId);
  const updatedCart = await cartRepository.getCartByUserId(parsedUserId);
  return { cart: updatedCart };
};

/**
 * Retrieve user's cart
 */
const getCartByUserId = async (userId) => {
  const parsedUserId = Number(userId);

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

  let cart = await cartRepository.getCartByUserId(parsedUserId);
  if (!cart) {
    return {
      id: null,
      user_id: parsedUserId,
      user,
      cart_items: [],
      itemCount: 0,
    };
  }

  const itemCount = cart.cart_items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.cart_items.reduce(
    (sum, item) => sum + Number(item.products?.price || 0) * item.quantity,
    0
  );

  return {
    ...cart,
    itemCount,
    totalAmount,
  };
};

module.exports = {
  addToCart,
  updateItemQuantity,
  removeCartItem,
  getCartByUserId,
};
