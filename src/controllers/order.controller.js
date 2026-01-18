const orderService = require('../services/order.service');
const { successResponse, errorResponse } = require('../utils/response');

const createOrder = async (req, res) => {
    try {
        const userId = req.user.id;
        const order = await orderService.createOrder(userId, req.body);
        return successResponse(res, order, 'Order created successfully', 201);
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
};

const getMyOrders = async (req, res) => {
    try {
        const userId = req.user.id;
        const orders = await orderService.getMyOrders(userId);
        return successResponse(res, orders, 'Orders retrieved');
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

const getShopOrders = async (req, res) => {
    try {
        const userId = req.user.id; // Shop owner
        const orders = await orderService.getShopOrders(userId);
        return successResponse(res, orders, 'Shop orders retrieved');
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

const getOrderById = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;
        const { orderId } = req.params;
        const order = await orderService.getOrderById(orderId, userId, userRole);
        return successResponse(res, order, 'Order details retrieved');
    } catch (error) {
        return errorResponse(res, error.message, 404);
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const userId = req.user.id;
        const { orderId } = req.params;
        const { status } = req.body;
        const order = await orderService.updateOrderStatus(userId, orderId, status);
        return successResponse(res, order, 'Order status updated');
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
};

const cancelOrder = async (req, res) => {
    try {
        const userId = req.user.id;
        const { orderId } = req.params;
        const order = await orderService.cancelOrder(userId, orderId);
        return successResponse(res, order, 'Order cancelled');
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getShopOrders,
    getOrderById,
    updateOrderStatus,
    cancelOrder
};
