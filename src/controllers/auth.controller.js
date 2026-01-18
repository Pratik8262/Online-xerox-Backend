const authService = require('../services/auth.service');
const { successResponse, errorResponse } = require('../utils/response');

const register = async (req, res) => {
    try {
        const { name, phone, email, password, role } = req.body;

        // Basic validation
        if (!name || !password || !role) {
            return errorResponse(res, 'Name, password, and role are required', 400);
        }

        if (!['customer', 'shop'].includes(role)) {
            return errorResponse(res, 'Invalid role', 400);
        }

        const data = await authService.register({ name, phone, email, password, role });
        return successResponse(res, data, 'Registration successful', 201);
    } catch (error) {
        console.error('Registration Error:', error);
        return errorResponse(res, error.message, 400); // 400 for bad request (e.g. duplicate user)
    }
};

const login = async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return errorResponse(res, 'Identifier (email/phone) and password are required', 400);
        }

        const data = await authService.login({ identifier, password });
        return successResponse(res, data, 'Login successful');
    } catch (error) {
        return errorResponse(res, error.message, 401); // 401 for auth failure
    }
};

const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await authService.getProfile(userId);
        return successResponse(res, user, 'Profile retrieved');
    } catch (error) {
        return errorResponse(res, error.message, 404);
    }
};

const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await authService.updateProfile(userId, req.body);
        return successResponse(res, user, 'Profile updated');
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile
};
