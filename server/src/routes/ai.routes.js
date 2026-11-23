const { Router } = require('express');
const aiController = require('../controllers/ai.controller');
const { aiLimiter } = require('../middlewares/rateLimiter');
const validate = require('../middlewares/validate');
const { chatSchema } = require('../validators/ai.validator');

const router = Router();

// AI Assistant endpoints (all protected by authGuard mounted in routes/index.js)
router.post('/chat', aiLimiter, validate(chatSchema), aiController.chat);
router.get('/history', aiController.getHistory);
router.delete('/history', aiController.clearHistory);

module.exports = router;
