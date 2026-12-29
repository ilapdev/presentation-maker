import { randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import type { FastifyReply, FastifyRequest } from 'fastify';

export const uploadsPath = fileURLToPath(
    new URL('../../uploads/', import.meta.url)
);

export const uploadDir = join(uploadsPath, 'presentations');

const stagingDir = fileURLToPath(
    new URL('../../.upload-tmp/', import.meta.url)
);

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const imageTypes: Record<string, string> = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/gif': 'gif',
    'image/webp': 'webp',
};

export async function prepareUploads() {
    await mkdir(uploadDir, { recursive: true });
    await mkdir(stagingDir, { recursive: true });
}

export async function uploadImage(
    request: FastifyRequest,
    reply: FastifyReply
) {
    const id = randomUUID();
    const temporary = join(stagingDir, id);

    try {
        const part = await request.file({
            limits: {
                fileSize: MAX_IMAGE_SIZE,
                files: 1,
            },
        });

        if (!part || part.fieldname !== 'file') {
            return reply.code(400).send({
                error: 'File is required',
            });
        }

        const extension = imageTypes[part.mimetype];

        if (!extension) {
            return reply.code(415).send({
                error: 'Unsupported image format',
            });
        }

        await pipeline(
            part.file,
            createWriteStream(temporary)
        );

        if (part.file.truncated) {
            return reply.code(413).send({
                error: 'File is too large',
            });
        }

        const filename = `${id}.${extension}`;

        await rename(
            temporary,
            join(uploadDir, filename)
        );

        return {
            url: `/uploads/presentations/${filename}`,
        };
    } catch (error) {
        if (
            error instanceof
            request.server.multipartErrors.RequestFileTooLargeError
        ) {
            return reply.code(413).send({
                error: 'File is too large',
            });
        }

        throw error;
    } finally {
        await rm(temporary, { force: true });
    }
}