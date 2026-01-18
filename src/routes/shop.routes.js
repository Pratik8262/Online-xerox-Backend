const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shop.controller');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

// Public routes (or protected? Prompt says GET /all, GET /:shopId. Usually public for customers to see shops)
// "Customers upload documents... to nearby shops." -> Customers need to see shops.
// Prompt doesn't specify auth for GET /all /:shopId. I will make them public or customer accessible. 
// "Protected" usually means logged in.

router.get('/all', shopController.getAllShops);
router.get('/:shopId', shopController.getShopById);

// Shop Owner Routes
router.post('/', verifyToken, authorizeRoles('shop'), shopController.createShop);
router.get('/my/shop', verifyToken, authorizeRoles('shop'), shopController.getMyShop);
router.put('/', verifyToken, authorizeRoles('shop'), shopController.updateShop);
router.delete('/', verifyToken, authorizeRoles('shop'), shopController.deleteShop);

module.exports = router;
