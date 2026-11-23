const productService = require('../services/product.service');

/**
 * GET /api/products/category/:categoryId
 * Or GET /api/categories/:categoryId/products
 * Returns active products belonging to the specified category
 */
const getActiveByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const result = await productService.getActiveProductsByCategory(categoryId);

    res.status(200).json({
      success: true,
      category: result.category,
      count: result.count,
      data: result.products,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActiveByCategory,
};
