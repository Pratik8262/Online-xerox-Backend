const pricingService = require('../services/pricing.service');
const shopService = require('../services/shop.service');
const { successResponse, errorResponse } = require('../utils/response');

const checkShopOwnership = async (userId) => {
    const shop = await shopService.getMyShop(userId);
    return shop;
};

const addPricing = async (req, res) => {
    try {
        const userId = req.user.id;
        const shop = await checkShopOwnership(userId);

        // Validate body
        const { print_type, paper_size, price_per_page } = req.body;
        if (!print_type || !paper_size || !price_per_page) {
            return errorResponse(res, 'Missing fields', 400);
        }

        const pricing = await pricingService.addPricing(shop.id, { print_type, paper_size, price_per_page });
        return successResponse(res, pricing, 'Pricing added successfully', 201);
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
};

const addBulkPricing = async (req, res) => {
    try {
        const userId = req.user.id;
        const shop = await checkShopOwnership(userId);

        const { pricing } = req.body; // Expecting array
        if (!Array.isArray(pricing)) {
            return errorResponse(res, 'Pricing must be an array', 400);
        }

        const results = await pricingService.addBulkPricing(shop.id, pricing);
        return successResponse(res, results, 'Bulk pricing added successfully', 201);
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
};

const getShopPricing = async (req, res) => {
    try {
        const { shopId } = req.params;
        const pricing = await pricingService.getPricingByShopId(shopId);
        return successResponse(res, pricing, 'Pricing retrieved');
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

const getMyPricing = async (req, res) => {
    try {
        const userId = req.user.id;
        const shop = await checkShopOwnership(userId);
        const pricing = await pricingService.getPricingByShopId(shop.id);
        return successResponse(res, pricing, 'My pricing retrieved');
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
}

const deletePricing = async (req, res) => {
    try {
        const userId = req.user.id;
        const shop = await checkShopOwnership(userId);
        const { pricingId } = req.params;

        await pricingService.deletePricing(shop.id, pricingId);
        return successResponse(res, null, 'Pricing deleted');
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
}

module.exports = {
    addPricing,
    addBulkPricing,
    getShopPricing,
    getMyPricing,
    deletePricing
};
