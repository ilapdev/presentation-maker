import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { prepare } from '../db.js';
import { upload } from '../middleware/upload.js';
import { registerAccess } from './access.js';

interface PresentationRecord {
    id: string;
    user_id: string;
    name: string;
    data: string;
    thumbnail: string | null;
    created_at: string;
    updated_at: string;
}

interface PresentationData {
    slides?: unknown[];
}

function parseSlides(data: string): PresentationData | null {
    try {
        return JSON.parse(data) as PresentationData;
    } catch {
        return null;
    }
}

export default async function presentationRoutes(
    app: FastifyInstance
): Promise<void> {
    registerAccess(app);

    app.post('/upload', {
        preHandler: [app.authenticate, upload.single('file')]
    }, async (request, reply) => {
        const file = request.file;

        if (!file) {
            return reply.status(400).send({
                error: 'File is required'
            });
        }

        const url = `/uploads/presentations/${file.filename}`;

        return reply.status(200).send({
            url
        });
    });

    app.get('/', {
        preHandler: [app.authenticate]
    }, async (request, reply) => {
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
    });

    app.get('/:id', {
        preHandler: [app.authenticate]
    }, async (request, reply) => {
        const user = request.user;

        if (!user) {
            return reply.status(401).send({ error: 'Unauthorized' });
        }

        const { id } = request.params as {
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
        `).get(id, user.id, user.id);

        if (!presentation) {
            return reply.status(404).send({
                error: 'Presentation not found'
            });
        }

        return reply.status(200).send(presentation);
    });

    app.post('/', {
        preHandler: [app.authenticate]
    }, async (request, reply) => {
        const user = request.user;

        if (!user) {
            return reply.status(401).send({ error: 'Unauthorized' });
        }

        const body = request.body as {
            name?: string;
            data?: string;
        } | undefined;

        const name = body?.name;
        const data = body?.data;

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

        try {
            JSON.parse(data);
        } catch {
            return reply.status(400).send({
                error: 'Invalid presentation data'
            });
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
    });

    app.put('/:id', {
        preHandler: [app.authenticate]
    }, async (request, reply) => {
        const user = request.user;

        if (!user) {
            return reply.status(401).send({ error: 'Unauthorized' });
        }

        const { id } = request.params as {
            id: string;
        };

        const body = request.body as {
            name?: string;
            data?: string;
        } | undefined;

        if (!body) {
            return reply.status(400).send({
                error: 'Request body is required'
            });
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
            return reply.status(404).send({
                error: 'Presentation not found'
            });
        }

        const updates: string[] = [];
        const values: string[] = [];

        if (body.name !== undefined) {
            if (typeof body.name !== 'string' || !body.name) {
                return reply.status(400).send({
                    error: 'Invalid name'
                });
            }

            updates.push('name = ?');
            values.push(body.name);
        }

        if (body.data !== undefined) {
            if (typeof body.data !== 'string' || !body.data) {
                return reply.status(400).send({
                    error: 'Invalid data'
                });
            }

            try {
                JSON.parse(body.data);
            } catch {
                return reply.status(400).send({
                    error: 'Invalid presentation data'
                });
            }

            updates.push('data = ?');
            values.push(body.data);
        }

        if (updates.length === 0) {
            return reply.status(400).send({
                error: 'No fields to update'
            });
        }

        const now = new Date().toISOString();

        updates.push('updated_at = ?');
        values.push(now);
        values.push(id);
        values.push(existing.user_id);

        const result = prepare(`
            UPDATE presentations
            SET ${updates.join(', ')}
            WHERE id = ? AND user_id = ?
        `).run(...values);

        if (result.changes === 0) {
            return reply.status(404).send({
                error: 'Presentation not found'
            });
        }

        return reply.status(200).send({
            ...existing,
            name: body.name ?? existing.name,
            data: body.data ?? existing.data,
            updated_at: now
        });
    });

    app.delete('/:id', {
        preHandler: [app.authenticate]
    }, async (request, reply) => {
        const user = request.user;

        if (!user) {
            return reply.status(401).send({ error: 'Unauthorized' });
        }

        const { id } = request.params as {
            id: string;
        };

        const result = prepare(`
            DELETE FROM presentations
            WHERE id = ? AND user_id = ?
        `).run(id, user.id);

        if (result.changes === 0) {
            return reply.status(404).send({
                error: 'Presentation not found'
            });
        }

        return reply.status(204).send();
    });
}
