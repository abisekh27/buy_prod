const { Router } = require('express');
const orderController = require('../controllers/order.controller');
const validate = require('../middlewares/validate');
const { placeOrderSchema } = require('../validators/order.validator');

const router = Router();

// POST /api/orders OR POST /api/orders/place → place order
router.post('/place', validate(placeOrderSchema), orderController.placeOrder);
router.post('/', validate(placeOrderSchema), orderController.placeOrder);

// GET /api/orders OR GET /api/orders/user/:userId → get all orders of authenticated user
router.get('/', orderController.getUserOrders);
router.get('/user/:userId', orderController.getUserOrders);

// GET /api/orders/:id → get order details by ID
router.get('/:id', orderController.getOrderById);

// PATCH /api/orders/:id/cancel → cancel order
router.patch('/:id/cancel', orderController.cancelOrder);

module.exports = router;
