const express = require('express');
const router = express.Router();
const fileController = require('../controllers/file.controller');
const { verifyToken, verifyUploadToken } = require('../middlewares/authMiddleware');

const { streamUpload } = require('../controllers/upload.controller');

router.post('/token/upload', verifyToken, fileController.getUploadToken);
router.post('/token/download', verifyToken, fileController.getDownloadToken);
router.post('/token/delete', verifyToken, fileController.getDeleteToken);

// Direct stream upload (replaces worker)
router.post('/upload', verifyUploadToken, streamUpload);

// Placeholder for other routes if needed (e.g. presigned url if not using worker)
// router.post('/upload-url', ...);

module.exports = router;
