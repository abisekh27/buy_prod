const cartService = require('../services/cart.service');

/**
 * POST /api/cart/add
 * Add a product to the authenticated user's cart
 */
const addItem = async (req, res, next) => {
  try {
    const {
      userId,
      user_id,
      productId,
      product_id,
      quantity = 1,
    } = req.body;

    // Use logged in user ID from JWT authGuard, fallback to body
    const resolvedUserId = req.user?.userId || userId || user_id;

    const result = await cartService.addToCart({
      userId: resolvedUserId,
      productId: productId || product_id,
      quantity,
    });

    res.status(200).json({
      success: true,
      message: 'Product successfully added to cart',
      data: {
        cartId: result.cartId,
        userId: result.userId,
        addedItem: result.addedItem,
        cart: result.cart,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/cart/update
 * Update product quantity in authenticated user's cart
 */
const updateQuantity = async (req, res, next) => {
  try {
    const { productId, product_id, quantity } = req.body;
    const resolvedUserId = req.user?.userId || req.body.userId;

    const result = await cartService.updateItemQuantity({
      userId: resolvedUserId,
      productId: productId || product_id,
      quantity,
    });

    res.status(200).json({
      success: true,
      message: 'Cart updated successfully',
      data: result.cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/cart/item/:itemId
 * Remove an item from the cart
 */
const removeItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const resolvedUserId = req.user?.userId;

    const result = await cartService.removeCartItem({
      userId: resolvedUserId,
      itemId,
    });

    res.status(200).json({
      success: true,
      message: 'Item removed from cart',
      data: result.cart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/cart
 * GET /api/cart/:userId
 * Get authenticated user's cart contents
 */
const getCart = async (req, res, next) => {
  try {
    const resolvedUserId = req.user?.userId || req.params.userId || req.query.userId || req.query.user_id;

    const cart = await cartService.getCartByUserId(resolvedUserId);

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addItem,
  updateQuantity,
  removeItem,
  getCart,
};
