import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));

export const uploadDir = join(__dirname, '..', '..', 'uploads', 'presentations');

mkdirSync(uploadDir, { recursive: true });

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const allowedMimeTypes: Record<string, string> = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/webp': '.webp',
    'image/gif': '.gif'
};
