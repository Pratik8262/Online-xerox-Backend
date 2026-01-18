const fileService = require('../services/file.service');
const { successResponse, errorResponse } = require('../utils/response');

const getUploadToken = (req, res) => {
    try {
        const userId = req.user.id;
        const token = fileService.generateUploadToken(userId);
        // Return token and worker url
        return successResponse(res, { token, uploadUrl: `${process.env.WORKER_BASE_URL}/upload` }, 'Upload token generated');
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

const getDownloadToken = (req, res) => {
    try {
        const userId = req.user.id;
        const { fileKey } = req.body;
        if (!fileKey) return errorResponse(res, 'File key required', 400);

        const token = fileService.generateDownloadToken(userId, fileKey);
        return successResponse(res, { token, downloadUrl: `${process.env.WORKER_BASE_URL}/download` }, 'Download token generated');
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

const getDeleteToken = (req, res) => {
    try {
        const userId = req.user.id;
        const { fileKey } = req.body;
        if (!fileKey) return errorResponse(res, 'File key required', 400);

        const token = fileService.generateDeleteToken(userId, fileKey);
        return successResponse(res, { token, deleteUrl: `${process.env.WORKER_BASE_URL}/delete` }, 'Delete token generated');
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
}

module.exports = {
    getUploadToken,
    getDownloadToken,
    getDeleteToken
};
