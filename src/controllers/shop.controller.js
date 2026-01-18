const shopService = require('../services/shop.service');
const { successResponse, errorResponse } = require('../utils/response');

const createShop = async (req, res) => {
    try {
        const userId = req.user.id;
        const { shop_name, address } = req.body;

        if (!shop_name || !address) {
            return errorResponse(res, 'Shop name and address are required', 400);
        }

        const shop = await shopService.createShop(userId, { shop_name, address });
        return successResponse(res, shop, 'Shop created successfully', 201);
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
};

const getAllShops = async (req, res) => {
    try {
        const shops = await shopService.getAllShops();
        return successResponse(res, shops, 'Shops retrieved successfully');
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

const getShopById = async (req, res) => {
    try {
        const { shopId } = req.params;
        const shop = await shopService.getShopById(shopId);
        return successResponse(res, shop, 'Shop retrieved successfully');
    } catch (error) {
        return errorResponse(res, error.message, 404);
    }
};

const getMyShop = async (req, res) => {
    try {
        const userId = req.user.id;
        const shop = await shopService.getMyShop(userId);
        return successResponse(res, shop, 'My shop retrieved successfully');
    } catch (error) {
        return errorResponse(res, error.message, 404);
    }
};

const updateShop = async (req, res) => {
    try {
        const userId = req.user.id;
        const shop = await shopService.updateShop(userId, req.body);
        return successResponse(res, shop, 'Shop updated successfully');
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
};

const deleteShop = async (req, res) => {
    try {
        const userId = req.user.id;
        await shopService.deleteShop(userId);
        return successResponse(res, null, 'Shop deleted successfully');
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
}

module.exports = {
    createShop,
    getAllShops,
    getShopById,
    getMyShop,
    updateShop,
    deleteShop
};
