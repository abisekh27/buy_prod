const prisma = require('../config/prisma');

/**
 * Get all categories
 */
const getAllCategories = async () => {
  return prisma.category.findMany({
    orderBy: { created_at: 'desc' },
  });
};

/**
 * Get only active categories
 */
const getActiveCategories = async () => {
  return prisma.category.findMany({
    where: { status: 'active' },
    orderBy: { name: 'asc' },
  });
};

/**
 * Get a single category by ID
 */
const getCategoryById = async (id) => {
  return prisma.category.findUnique({
    where: { id: Number(id) },
  });
};

/**
 * Get a single category by slug
 */
const getCategoryBySlug = async (slug) => {
  return prisma.category.findUnique({
    where: { slug },
  });
};

module.exports = {
  getAllCategories,
  getActiveCategories,
  getCategoryById,
  getCategoryBySlug,
};
