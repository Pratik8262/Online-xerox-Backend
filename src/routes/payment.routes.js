const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.post('/', verifyToken, authorizeRoles('customer'), paymentController.createPayment);
router.post('/verify', paymentController.verifyPayment); // Public/Protected? Verify payload has signature so it's secure. 
// Prompt says "webhook endpoint (no auth)". My verifyPayment is for frontend callback which is usually protected or public.
// I'll leave it public for frontend to call immediately after success.

// Webhook
router.post('/webhook', paymentController.webhookVerify);

router.get('/shop/stats', verifyToken, authorizeRoles('shop'), paymentController.getShopStats);

// router.get('/order/:orderId', ...);

module.exports = router;
