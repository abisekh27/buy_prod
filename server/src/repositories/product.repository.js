const prisma = require('../config/prisma');

/**
 * Get active products by category ID
 * Includes product images and category information
 */
const getActiveProductsByCategoryId = async (categoryId) => {
  return prisma.products.findMany({
    where: {
      category_id: Number(categoryId),
      status: 'active',
    },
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
    orderBy: {
      created_at: 'desc',
    },
  });
};

/**
 * Get a single product by ID
 */
const getProductById = async (id) => {
  return prisma.products.findUnique({
    where: {
      id: Number(id),
    },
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
  });
};

/**
 * Decrement product stock
 */
const decrementStock = async (id, quantity, tx = prisma) => {
  return tx.products.update({
    where: { id: Number(id) },
    data: {
      stock: {
        decrement: Number(quantity),
      },
    },
  });
};

/**
 * Increment product stock (e.g. on order cancellation)
 */
const incrementStock = async (id, quantity, tx = prisma) => {
  return tx.products.update({
    where: { id: Number(id) },
    data: {
      stock: {
        increment: Number(quantity),
      },
    },
  });
};

module.exports = {
  getActiveProductsByCategoryId,
  getProductById,
  decrementStock,
  incrementStock,
};
