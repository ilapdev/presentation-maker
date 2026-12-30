import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';

import { uploadImage } from '../middleware/upload.js';
import { prepare } from '../db.js';
import { registerAccess } from './access.js';
import { registerSyncRoutes } from './sync.js';

interface PresentationRecord {
    id: string;
    user_id: string;
    name: string;
    data: string;
    thumbnail: string | null;
    created_at: string;
    updated_at: string;
    revision: number;
}

interface PresentationBody {
    name?: string;
    data?: string;
}

function parsePresentationData(
    data: string
): { slides: unknown[] } | null {
    try {
        const presentationData: unknown = JSON.parse(data);

        if (
            !presentationData ||
            typeof presentationData !== 'object' ||
            !('slides' in presentationData)
        ) {
            return null;
        }

        const slides = presentationData.slides;

        if (!Array.isArray(slides)) {
            return null;
        }

        const slideIds = new Set<string>();

        for (const slide of slides) {
            if (
                !slide ||
                typeof slide.id !== 'string' ||
                !slide.id ||
                slideIds.has(slide.id) ||
                typeof slide.name !== 'string' ||
                !Array.isArray(slide.objects) ||
                typeof slide.background?.type !== 'string'
            ) {
                return null;
            }

            slideIds.add(slide.id);
        }

        return { slides };
    } catch {
        return null;
    }
}

export default async function registerPresentationRoutes(
    app: FastifyInstance
): Promise<void> {
    registerAccess(app);
    registerSyncRoutes(app);

    app.post('/upload', {
        onRequest: app.authenticate,
        handler: uploadImage
    });

    app.get('/', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const currentUser = request.user;

            if (!currentUser) {
                return reply.status(401).send({
                    error: 'Unauthorized'
                });
            }

            const presentations = prepare(`
                SELECT
                    id,
                    name,
                    data,
                    thumbnail,
                    created_at,
                    updated_at
                FROM presentations
                WHERE user_id = ?
                ORDER BY updated_at DESC
            `).all(currentUser.id) as PresentationRecord[];

            const presentationList = presentations.map(presentation => {
                const { data, ...metadata } = presentation;
                const parsedData = parsePresentationData(data);

                return {
                    ...metadata,
                    firstSlide: parsedData?.slides[0] ?? null,
                    slideCount: parsedData?.slides.length ?? 0
                };
            });

            return reply.send(presentationList);
        }
    });

    app.get('/:id', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const currentUser = request.user;

            if (!currentUser) {
                return reply.status(401).send({
                    error: 'Unauthorized'
                });
            }

            const { id: presentationId } = request.params as {
                id: string;
            };

            const presentation = prepare(`
                SELECT *
                FROM presentations
                WHERE id = ?
                AND (
                    user_id = ?
                    OR id IN (
                        SELECT presentation_id
                        FROM presentation_access
                        WHERE user_id = ?
                    )
                )
            `).get(
                presentationId,
                currentUser.id,
                currentUser.id
            ) as PresentationRecord | undefined;

            if (!presentation) {
                return reply.status(404).send({
                    error: 'Presentation not found'
                });
            }

            return reply.status(200).send(presentation);
        }
    });

    app.post('/', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const currentUser = request.user;

            if (!currentUser) {
                return reply.status(401).send({
                    error: 'Unauthorized'
                });
            }

            const requestBody = request.body as
                PresentationBody | undefined;

            const name = requestBody?.name;
            const data = requestBody?.data;

            if (
                typeof name !== 'string' ||
                !name ||
                typeof data !== 'string' ||
                !data
            ) {
                return reply.status(400).send({
                    error: 'Name and data are required'
                });
            }

            if (!parsePresentationData(data)) {
                return reply.status(400).send({
                    error: 'Invalid presentation data'
                });
            }

            const presentationId = randomUUID();
            const currentDate = new Date().toISOString();

            prepare(`
                INSERT INTO presentations (
                    id,
                    user_id,
                    name,
                    data,
                    created_at,
                    updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?)
            `).run(
                presentationId,
                currentUser.id,
                name,
                data,
                currentDate,
                currentDate
            );

            return reply.status(201).send({
                id: presentationId,
                name,
                data,
                created_at: currentDate,
                updated_at: currentDate
            });
        }
    });

    app.put('/:id', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const currentUser = request.user;

            if (!currentUser) {
                return reply.status(401).send({
                    error: 'Unauthorized'
                });
            }

            const { id: presentationId } = request.params as {
                id: string;
            };

            const requestBody = request.body as
                PresentationBody | undefined;

            if (!requestBody) {
                return reply.status(400).send({
                    error: 'Request body is required'
                });
            }

            const existingPresentation = prepare(`
                SELECT *
                FROM presentations
                WHERE id = ?
                AND (
                    user_id = ?
                    OR id IN (
                        SELECT presentation_id
                        FROM presentation_access
                        WHERE user_id = ?
                        AND role = 'editor'
                    )
                )
            `).get(
                presentationId,
                currentUser.id,
                currentUser.id
            ) as PresentationRecord | undefined;

            if (!existingPresentation) {
                return reply.status(404).send({
                    error: 'Presentation not found'
                });
            }

            const updateFields: string[] = [];
            const updateValues: string[] = [];

            if (requestBody.name !== undefined) {
                if (
                    typeof requestBody.name !== 'string' ||
                    !requestBody.name
                ) {
                    return reply.status(400).send({
                        error: 'Invalid name'
                    });
                }

                updateFields.push('name = ?');
                updateValues.push(requestBody.name);
            }

            if (requestBody.data !== undefined) {
                if (
                    typeof requestBody.data !== 'string' ||
                    !requestBody.data
                ) {
                    return reply.status(400).send({
                        error: 'Invalid data'
                    });
                }

                if (!parsePresentationData(requestBody.data)) {
                    return reply.status(400).send({
                        error: 'Invalid presentation data'
                    });
                }

                updateFields.push('data = ?');
                updateValues.push(requestBody.data);
            }

            if (updateFields.length === 0) {
                return reply.status(400).send({
                    error: 'No fields to update'
                });
            }

            const currentDate = new Date().toISOString();

            updateFields.push('updated_at = ?');
            updateValues.push(currentDate);
            updateValues.push(presentationId);

            const result = prepare(`
                UPDATE presentations
                SET ${updateFields.join(', ')}
                WHERE id = ?
            `).run(...updateValues);

            if (result.changes === 0) {
                return reply.status(404).send({
                    error: 'Presentation not found'
                });
            }

            return reply.status(200).send({
                ...existingPresentation,
                name: requestBody.name ?? existingPresentation.name,
                data: requestBody.data ?? existingPresentation.data,
                updated_at: currentDate
            });
        }
    });

    app.delete('/:id', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const currentUser = request.user;

            if (!currentUser) {
                return reply.status(401).send({
                    error: 'Unauthorized'
                });
            }

            const { id: presentationId } = request.params as {
                id: string;
            };

            const result = prepare(`
                DELETE FROM presentations
                WHERE id = ? AND user_id = ?
            `).run(presentationId, currentUser.id);

            if (result.changes === 0) {
                return reply.status(404).send({
                    error: 'Presentation not found'
                });
            }

            return reply.status(204).send();
        }
    });
}