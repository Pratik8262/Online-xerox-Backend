const Busboy = require('busboy');
const { PutObjectCommand } = require('@aws-sdk/client-s3');
const { r2 } = require('../cloudflare/config');
const crypto = require('crypto');

function streamUpload(req, res) {
    const busboy = Busboy({ headers: req.headers });

    let uploadPromise;

    busboy.on("file", (fieldname, file, info) => {
        const { filename, mimeType } = info;

        const key = `uploads/${crypto.randomUUID()}-${filename}`;

        const contentLength = Number(req.headers["content-length"]);

        const command = new PutObjectCommand({
            Bucket: process.env.CLOUDFLARE_BUCKET_NAME,
            Key: key,
            Body: file,
            ContentType: mimeType,
            ContentLength: contentLength
        });

        uploadPromise = r2.send(command).then(() => key);
    });

    busboy.on("finish", async () => {
        try {
            if (!uploadPromise) {
                return res.status(400).json({ error: "No file uploaded" });
            }
            const key = await uploadPromise;
            res.json({ success: true, key });
        } catch (err) {
            console.error('Upload Error:', err);
            res.status(500).json({ error: "Upload failed: " + err.message });
        }
    });

    busboy.on("error", (err) => {
        console.error('Busboy Error:', err);
        res.status(500).json({ error: "Upload stream failed" });
    });

    req.pipe(busboy);
}

module.exports = { streamUpload };
