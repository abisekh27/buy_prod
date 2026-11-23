const { Router } = require('express');
const cartController = require('../controllers/cart.controller');
const validate = require('../middlewares/validate');
const { addItemSchema, updateQuantitySchema } = require('../validators/cart.validator');

const router = Router();

// POST /api/cart/add OR POST /api/cart → add item to authenticated user's cart
router.post('/add', validate(addItemSchema), cartController.addItem);
router.post('/', validate(addItemSchema), cartController.addItem);

// PUT /api/cart/update → update quantity of item
router.put('/update', validate(updateQuantitySchema), cartController.updateQuantity);

// DELETE /api/cart/item/:itemId → remove item from cart
router.delete('/item/:itemId', cartController.removeItem);

// GET /api/cart OR GET /api/cart/:userId → get cart
router.get('/', cartController.getCart);
router.get('/:userId', cartController.getCart);

module.exports = router;
