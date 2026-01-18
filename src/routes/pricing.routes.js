const express = require('express');
const router = express.Router();
const pricingController = require('../controllers/pricing.controller');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

// Public
router.get('/shop/:shopId', pricingController.getShopPricing);

// Shop Owner
/* 
NOTE: The prompt puts GET /my/pricing under /api/pricing/my/pricing
So we need to be careful with route order or specific paths.
POST /           -> shop role
POST /bulk       -> shop role
GET /my/pricing  -> shop role
DELETE /:pricingId -> shop role
*/

router.post('/', verifyToken, authorizeRoles('shop'), pricingController.addPricing);
router.post('/bulk', verifyToken, authorizeRoles('shop'), pricingController.addBulkPricing);
router.get('/my/pricing', verifyToken, authorizeRoles('shop'), pricingController.getMyPricing);
router.delete('/:pricingId', verifyToken, authorizeRoles('shop'), pricingController.deletePricing);

module.exports = router;
