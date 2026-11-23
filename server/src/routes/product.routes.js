const { Router } = require('express');
const productController = require('../controllers/product.controller');

const router = Router();

// GET /api/products/:categoryId → get active products by category ID
router.get('/:categoryId', productController.getActiveByCategory);

module.exports = router;
