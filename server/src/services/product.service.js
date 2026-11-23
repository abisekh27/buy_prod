const productRepository = require('../repositories/product.repository');
const categoryRepository = require('../repositories/category.repository');

/**
 * Fetch active products for a specific category
 */
const getActiveProductsByCategory = async (categoryId) => {
  const parsedCategoryId = Number(categoryId);

  if (isNaN(parsedCategoryId) || parsedCategoryId <= 0) {
    const error = new Error('Invalid category ID provided');
    error.statusCode = 400;
    throw error;
  }

  // Check if category exists
  const category = await categoryRepository.getCategoryById(parsedCategoryId);
  if (!category) {
    const error = new Error(`Category with ID ${categoryId} not found`);
    error.statusCode = 404;
    throw error;
  }

  const products = await productRepository.getActiveProductsByCategoryId(parsedCategoryId);

  return {
    category: {
      id: category.id,
      name: category.name,
      slug: category.slug,
      status: category.status,
    },
    count: products.length,
    products,
  };
};

module.exports = {
  getActiveProductsByCategory,
};
