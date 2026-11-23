const categoryRepository = require('../repositories/category.repository');

/**
 * Fetch all categories
 */
const getAllCategories = async () => {
  const categories = await categoryRepository.getAllCategories();
  return categories;
};

/**
 * Fetch only active categories
 */
const getActiveCategories = async () => {
  const categories = await categoryRepository.getActiveCategories();
  return categories;
};

/**
 * Fetch a single category by ID
 */
const getCategoryById = async (id) => {
  const category = await categoryRepository.getCategoryById(id);
  if (!category) {
    const error = new Error(`Category with id ${id} not found`);
    error.statusCode = 404;
    throw error;
  }
  return category;
};

/**
 * Fetch a single category by slug
 */
const getCategoryBySlug = async (slug) => {
  const category = await categoryRepository.getCategoryBySlug(slug);
  if (!category) {
    const error = new Error(`Category with slug "${slug}" not found`);
    error.statusCode = 404;
    throw error;
  }
  return category;
};

module.exports = {
  getAllCategories,
  getActiveCategories,
  getCategoryById,
  getCategoryBySlug,
};
