const categoryService = require('../services/category.service');

/**
 * GET /api/categories
 * Returns all categories
 */
const getAll = async (req, res, next) => {
  try {
    const categories = await categoryService.getAllCategories();
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/active
 * Returns only active categories
 */
const getActive = async (req, res, next) => {
  try {
    const categories = await categoryService.getActiveCategories();
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/:id
 * Returns a single category by ID
 */
const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await categoryService.getCategoryById(id);
    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/slug/:slug
 * Returns a single category by slug
 */
const getBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const category = await categoryService.getCategoryBySlug(slug);
    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getActive, getById, getBySlug };
