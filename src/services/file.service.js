const jwt = require('jsonwebtoken');

const generateUploadToken = (userId) => {
    // Token valid for 1 hour, allows upload action
    const payload = {
        userId,
        action: 'upload',
        exp: Math.floor(Date.now() / 1000) + 3600 // 1 hour
    };
    return jwt.sign(payload, process.env.UPLOAD_TOKEN_SECRET);
};

const generateDownloadToken = (userId, fileKey) => {
    // Token valid for 15 mins, allows download specific key
    const payload = {
        userId,
        fileKey,
        action: 'download',
        exp: Math.floor(Date.now() / 1000) + 900 // 15 mins
    };
    return jwt.sign(payload, process.env.UPLOAD_TOKEN_SECRET);
};

const generateDeleteToken = (userId, fileKey) => {
    const payload = {
        userId,
        fileKey,
        action: 'delete',
        exp: Math.floor(Date.now() / 1000) + 900
    };
    return jwt.sign(payload, process.env.UPLOAD_TOKEN_SECRET);
};

module.exports = {
    generateUploadToken,
    generateDownloadToken,
    generateDeleteToken
};
