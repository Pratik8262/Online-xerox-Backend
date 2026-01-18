const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/response');

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return errorResponse(res, 'Access denied. No token provided.', 401);
    }

    const token = authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
        return errorResponse(res, 'Access denied. No token provided.', 401);
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return errorResponse(res, 'Invalid token.', 401);
    }
};

const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return errorResponse(res, 'Access denied. Insufficient permissions.', 403);
        }
        next();
    };
};

const verifyUploadToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return errorResponse(res, 'Access denied. No token provided.', 401);
    }

    const token = authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
        return errorResponse(res, 'Access denied. No token provided.', 401);
    }

    try {
        const decoded = jwt.verify(token, process.env.UPLOAD_TOKEN_SECRET);
        if (decoded.action !== 'upload') {
            return errorResponse(res, 'Invalid token action.', 403);
        }
        req.user = { id: decoded.userId }; // Map to req.user for consistency if needed
        next();
    } catch (err) {
        return errorResponse(res, 'Invalid upload token.', 401);
    }
};

module.exports = { verifyToken, verifyUploadToken, authorizeRoles };
