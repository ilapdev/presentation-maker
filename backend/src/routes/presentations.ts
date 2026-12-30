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

function parseSlides(data: string): { slides: unknown[] } | null {
    try {
        const value: unknown = JSON.parse(data);
        if (!value || typeof value !== 'object' || !('slides' in value)) return null;
        const slides = value.slides;
        if (!Array.isArray(slides)) return null;

        const ids = new Set<string>();
        for (const slide of slides) {
            if (
                !slide ||
                typeof slide.id !== 'string' ||
                !slide.id ||
                ids.has(slide.id) ||
                typeof slide.name !== 'string' ||
                !Array.isArray(slide.objects) ||
                typeof slide.background?.type !== 'string'
            )
                return null;
            ids.add(slide.id);
        }
        return { slides };
    } catch {
        return null;
    }
}

export default async function presentationRoutes(app: FastifyInstance): Promise<void> {
    registerAccess(app);
    registerSyncRoutes(app);

    app.post('/upload', { onRequest: app.authenticate }, uploadImage);

    app.get(
        '/',
        {
            preHandler: [app.authenticate]
        },
        async (request, reply) => {
            const user = request.user;

            if (!user) {
                return reply.status(401).send({ error: 'Unauthorized' });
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
            `).all(user.id) as PresentationRecord[];

            const result = presentations.map(presentation => {
                const { data, ...metadata } = presentation;
                const parsed = parseSlides(data);

                return {
                    ...metadata,
                    firstSlide: parsed?.slides?.[0] ?? null,
                    slideCount: parsed?.slides?.length ?? 0
                };
            });

            return reply.send(result);
        }
    );

    app.get(
        '/:id',
        {
            preHandler: [app.authenticate]
        },
        async (request, reply) => {
            const user = request.user;

            if (!user) {
                return reply.status(401).send({ error: 'Unauthorized' });
            }

            const { id } = request.params as { id: string };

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
            `).get(id, user.id, user.id) as PresentationRecord | undefined;

            if (!presentation) {
                return reply.status(404).send({ error: 'Presentation not found' });
            }

            return reply.status(200).send(presentation);
        }
    );

    app.post(
        '/',
        {
            preHandler: [app.authenticate]
        },
        async (request, reply) => {
            const user = request.user;

            if (!user) {
                return reply.status(401).send({ error: 'Unauthorized' });
            }

            const body = request.body as { name?: string; data?: string } | undefined;

            const name = body?.name;
            const data = body?.data;

            if (typeof name !== 'string' || !name || typeof data !== 'string' || !data) {
                return reply.status(400).send({ error: 'Name and data are required' });
            }

            if (!parseSlides(data)) {
                return reply.status(400).send({ error: 'Invalid presentation data' });
            }

            const id = randomUUID();
            const now = new Date().toISOString();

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
            `).run(id, user.id, name, data, now, now);

            return reply.status(201).send({
                id,
                name,
                data,
                created_at: now,
                updated_at: now
            });
        }
    );

    app.put(
        '/:id',
        {
            preHandler: [app.authenticate]
        },
        async (request, reply) => {
            const user = request.user;

            if (!user) {
                return reply.status(401).send({ error: 'Unauthorized' });
            }

            const { id } = request.params as { id: string };

            const body = request.body as { name?: string; data?: string } | undefined;

            if (!body) {
                return reply.status(400).send({ error: 'Request body is required' });
            }

            const existing = prepare(`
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
            `).get(id, user.id, user.id) as PresentationRecord | undefined;

            if (!existing) {
                return reply.status(404).send({ error: 'Presentation not found' });
            }

            const updates: string[] = [];
            const values: string[] = [];

            if (body.name !== undefined) {
                if (typeof body.name !== 'string' || !body.name) {
                    return reply.status(400).send({ error: 'Invalid name' });
                }

                updates.push('name = ?');
                values.push(body.name);
            }

            if (body.data !== undefined) {
                if (typeof body.data !== 'string' || !body.data) {
                    return reply.status(400).send({ error: 'Invalid data' });
                }

                if (!parseSlides(body.data)) {
                    return reply.status(400).send({ error: 'Invalid presentation data' });
                }

                updates.push('data = ?');
                values.push(body.data);
            }

            if (updates.length === 0) {
                return reply.status(400).send({ error: 'No fields to update' });
            }

            const now = new Date().toISOString();

            updates.push('updated_at = ?');
            values.push(now);
            values.push(id);

            const result = prepare(`
                UPDATE presentations
                SET ${updates.join(', ')}
                WHERE id = ?
            `).run(...values);

            if (result.changes === 0) {
                return reply.status(404).send({ error: 'Presentation not found' });
            }

            return reply.status(200).send({
                ...existing,
                name: body.name ?? existing.name,
                data: body.data ?? existing.data,
                updated_at: now
            });
        }
    );

    app.delete(
        '/:id',
        {
            preHandler: [app.authenticate]
        },
        async (request, reply) => {
            const user = request.user;

            if (!user) {
                return reply.status(401).send({ error: 'Unauthorized' });
            }

            const { id } = request.params as { id: string };

            const result = prepare(`
                DELETE FROM presentations
                WHERE id = ? AND user_id = ?
            `).run(id, user.id);

            if (result.changes === 0) {
                return reply.status(404).send({ error: 'Presentation not found' });
            }

            return reply.status(204).send();
        }
    );
}
