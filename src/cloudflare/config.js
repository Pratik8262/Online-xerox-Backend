const { S3Client } = require("@aws-sdk/client-s3");
require('dotenv').config();

const r2 = new S3Client({
    region: "auto",
    endpoint: process.env.CLOUDFLARE_ENDPOINT,
    credentials: {
        accessKeyId: process.env.CLOUDFLARE_ACCESS_ID,
        secretAccessKey: process.env.CLOUDFLARE_SECRET_KEY
    }
});

module.exports = { r2 };
