const prisma = require('../config/prisma');

/**
 * Find cart by user ID
 */
const findCartByUserId = async (userId) => {
  return prisma.carts.findUnique({
    where: { user_id: Number(userId) },
  });
};

/**
 * Create a new cart for a user
 */
const createCart = async (userId) => {
  return prisma.carts.create({
    data: {
      user_id: Number(userId),
    },
  });
};

/**
 * Find existing cart item by cart ID and product ID
 */
const findCartItem = async (cartId, productId) => {
  return prisma.cart_items.findFirst({
    where: {
      cart_id: Number(cartId),
      product_id: Number(productId),
    },
  });
};

/**
 * Insert a new item into cart_items
 */
const addCartItem = async (cartId, productId, quantity) => {
  return prisma.cart_items.create({
    data: {
      cart_id: Number(cartId),
      product_id: Number(productId),
      quantity: Number(quantity),
    },
    include: {
      products: {
        include: {
          product_images: true,
          categories: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });
};

/**
 * Update quantity for an existing cart item
 */
const updateCartItemQuantity = async (cartItemId, newQuantity) => {
  return prisma.cart_items.update({
    where: { id: Number(cartItemId) },
    data: { quantity: Number(newQuantity) },
    include: {
      products: {
        include: {
          product_images: true,
          categories: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });
};

/**
 * Delete a single cart item
 */
const deleteCartItem = async (cartItemId) => {
  return prisma.cart_items.delete({
    where: { id: Number(cartItemId) },
  });
};

/**
 * Fetch full cart details with items and products by user ID
 */
const getCartByUserId = async (userId) => {
  return prisma.carts.findUnique({
    where: { user_id: Number(userId) },
    include: {
      cart_items: {
        include: {
          products: {
            include: {
              product_images: true,
              categories: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
      },
      users: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

/**
 * Clear all items from a cart (e.g. after order placement)
 */
const clearCartItems = async (cartId, tx = prisma) => {
  return tx.cart_items.deleteMany({
    where: { cart_id: Number(cartId) },
  });
};

module.exports = {
  findCartByUserId,
  createCart,
  findCartItem,
  addCartItem,
  updateCartItemQuantity,
  deleteCartItem,
  getCartByUserId,
  clearCartItems,
};
