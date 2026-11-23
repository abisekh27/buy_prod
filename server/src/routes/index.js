const { Router } = require('express');
const authRoutes = require('./auth.routes');
const categoryRoutes = require('./category.routes');
const productRoutes = require('./product.routes');
const cartRoutes = require('./cart.routes');
const orderRoutes = require('./order.routes');
const aiRoutes = require('./ai.routes');
const authGuard = require('../middlewares/authGuard');

const router = Router();

// ── Public Auth API ─────────────────────────────────────────
router.use('/auth', authRoutes);

// ── Auth Guard for all protected APIs ───────────────────────
router.use(authGuard);

// ── Protected APIs ──────────────────────────────────────────
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/ai', aiRoutes);

module.exports = router;
