import type { FastifyInstance } from 'fastify';
import { prepare } from '../db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

interface PresentationRecord {
    id: string;
    user_id: string;
    name: string;
    data: string;
    thumbnail: string | null;
    created_at: string;
    updated_at: string;
}

export default async function presentationRoutes(app: FastifyInstance): Promise<void> {
    app.get('/', async (request, reply) => {
        await app.authenticate(request);

        const user = (request as AuthenticatedRequest).user;

        const presentations = prepare(
            'SELECT id, name, thumbnail, `created_at`, updated_at FROM presentations WHERE user_id = ? ORDER BY updated_at DESC'
        ).all(user.id);

        return presentations;
    });

    app.get('/:id', async (request, reply) => {
        await app.authenticate(request);

        const user = (request as AuthenticatedRequest).user;
        const { id } = request.params as { id: string };

        const presentation = prepare(
            'SELECT * FROM presentations WHERE id = ? AND user_id = ?'
        ).get(id, user.id);

        if (!presentation) {
            return reply.status(404).send({
                error: 'Presentation not found'
            });
        }

        return presentation;
    });

    app.post('/', async (request, reply) => {
        await app.authenticate(request);

        const user = (request as AuthenticatedRequest).user;

        const body = request.body as {
            name: string;
            data: string;
        } | undefined;

        const name = body?.name;
        const data = body?.data;

        if (
            typeof name !== 'string' ||
            typeof data !== 'string' ||
            !name ||
            !data
        ) {
            return reply.status(400).send({
                error: 'Name and data are required'
            });
        }

        const id = crypto.randomUUID();
        const now = new Date().toISOString();

        prepare(
            'INSERT INTO presentations (id, user_id, name, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(id, user.id, name, data, now, now);

        return reply.status(201).send({
            id,
            name,
            data,
            created_at: now,
            updated_at: now
        });
    });

    app.put('/:id', async (request, reply) => {
        await app.authenticate(request);

        const user = (request as AuthenticatedRequest).user;
        const { id } = request.params as { id: string };

        const body = request.body as {
            name?: string;
            data?: string;
        } | undefined;

        if (!body) {
            return reply.status(400).send({
                error: 'Request body is required'
            });
        }

        const existing = prepare(
            'SELECT * FROM presentations WHERE id = ? AND user_id = ?'
        ).get(id, user.id) as PresentationRecord | undefined;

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
        values.push(user.id);

        prepare(
            `UPDATE presentations SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`
        ).run(...values);

        return {
            id,
            name: body.name ?? existing.name,
            data: body.data ?? existing.data,
            updated_at: now
        };
    });

    app.delete('/:id', async (request, reply) => {
        await app.authenticate(request);

        const user = (request as AuthenticatedRequest).user;
        const { id } = request.params as { id: string };

        const result = prepare(
            'DELETE FROM presentations WHERE id = ? AND user_id = ?'
        ).run(id, user.id);

        if (result.changes === 0) {
            return reply.status(404).send({
                error: 'Presentation not found'
            });
        }

        return reply.status(204).send();
    });
}