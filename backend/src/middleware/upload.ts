import multer from 'fastify-multer';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const uploadDir = join(__dirname, '..', '..', 'uploads', 'presentations');

mkdirSync(uploadDir, { recursive: true });

const extensions: Record<string, string> = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/webp': '.webp',
    'image/gif': '.gif'
};

const upload: ReturnType<typeof multer> = multer({
    storage: multer.diskStorage({
        destination: uploadDir,

        filename: (_request, file, callback) => {
            const extension = extensions[file.mimetype] ?? '';

            callback(null, `${randomUUID()}${extension}`);
        }
    }),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    fileFilter: (_request, file, callback) => {
        if (!extensions[file.mimetype]) {
            return callback(new Error('Unsupported image format'));
        }

        callback(null, true);
    }
});

export { upload, uploadDir };
