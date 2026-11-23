const { Router } = require('express');
const categoryController = require('../controllers/category.controller');
const productController = require('../controllers/product.controller');

const router = Router();

// GET /api/categories                    → all categories
router.get('/', categoryController.getAll);

// GET /api/categories/active             → active categories only
router.get('/active', categoryController.getActive);

// GET /api/categories/slug/:slug         → by slug
router.get('/slug/:slug', categoryController.getBySlug);

// GET /api/categories/:categoryId/products → active products for category
router.get('/:categoryId/products', productController.getActiveByCategory);

// GET /api/categories/:id                → by id  (keep last to avoid conflict)
router.get('/:id', categoryController.getById);

module.exports = router;
