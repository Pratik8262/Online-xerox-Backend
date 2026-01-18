const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.post('/', verifyToken, authorizeRoles('customer'), orderController.createOrder);
router.get('/my', verifyToken, authorizeRoles('customer'), orderController.getMyOrders);

router.get('/shop', verifyToken, authorizeRoles('shop'), orderController.getShopOrders);

// Shared
router.get('/:orderId', verifyToken, orderController.getOrderById);

router.put('/:orderId/status', verifyToken, authorizeRoles('shop'), orderController.updateOrderStatus);
router.put('/:orderId/cancel', verifyToken, authorizeRoles('customer'), orderController.cancelOrder);

// History usually part of details, but if separate endpoint needed:
// router.get('/:orderId/history', ...) -> getOrderById returns logs already.

module.exports = router;
