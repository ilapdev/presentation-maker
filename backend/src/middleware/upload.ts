import { randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import type { FastifyReply, FastifyRequest } from 'fastify';
import {
    MAX_IMAGE_SIZE,
    IMAGE_EXTENSIONS
} from '../config/upload.js';

export { MAX_IMAGE_SIZE } from '../config/upload.js';

export const uploadsPath = fileURLToPath(
    new URL('../../uploads/', import.meta.url)
);

export const uploadDir = join(uploadsPath, 'presentations');

const temporaryUploadDir = fileURLToPath(
    new URL('../../.upload-tmp/', import.meta.url)
);

export async function prepareUploads() {
    await mkdir(uploadDir, { recursive: true });
    await mkdir(temporaryUploadDir, { recursive: true });
}

export async function uploadImage(
    request: FastifyRequest,
    reply: FastifyReply
) {
    const fileId = randomUUID();
    const temporaryFilePath = join(temporaryUploadDir, fileId);

    try {
        const filePart = await request.file({
            limits: {
                fileSize: MAX_IMAGE_SIZE,
                files: 1
            }
        });

        if (!filePart || filePart.fieldname !== 'file') {
            return reply.code(400).send({
                error: 'File is required'
            });
        }

        const extension = IMAGE_EXTENSIONS[filePart.mimetype];

        if (!extension) {
            return reply.code(415).send({
                error: 'Unsupported image format'
            });
        }

        await pipeline(
            filePart.file,
            createWriteStream(temporaryFilePath)
        );

        if (filePart.file.truncated) {
            return reply.code(413).send({
                error: 'File is too large'
            });
        }

        const fileName = `${fileId}.${extension}`;
        const uploadedFilePath = join(uploadDir, fileName);

        await rename(temporaryFilePath, uploadedFilePath);

        return {
            url: `/uploads/presentations/${fileName}`
        };
    } catch (error) {
        if (
            error instanceof
            request.server.multipartErrors.RequestFileTooLargeError
        ) {
            return reply.code(413).send({
                error: 'File is too large'
            });
        }

        throw error;
    } finally {
        await rm(temporaryFilePath, { force: true });
    }
}