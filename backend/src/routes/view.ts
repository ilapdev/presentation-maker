import type { FastifyInstance } from 'fastify';

import { prepare } from '../db.js';
import { readAuthToken } from '../services/authTokens.js';

interface ViewRecord {
    id: string;
    name: string;
    data: string;
    user_id: string;
    public_access: number;
}

export function registerViewRoutes(app: FastifyInstance) {
    const columns = prepare(
        'PRAGMA table_info(presentations)'
    ).all() as { name: string }[];

    if (!columns.some(column => column.name === 'public_access')) {
        prepare(`
            ALTER TABLE presentations
            ADD COLUMN public_access INTEGER NOT NULL DEFAULT 0
                CHECK (public_access IN (0, 1))
        `).run();
    }

    prepare(`
        UPDATE presentation_access
        SET role = 'viewer'
        WHERE role = 'editor'
    `).run();

    app.put('/:id/public-access', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const { id } = request.params as { id: string };
            const body = request.body as {
                enabled?: unknown;
            } | undefined;

            if (typeof body?.enabled !== 'boolean') {
                return reply.code(400).send({
                    error: 'Invalid public access value'
                });
            }

            const result = prepare(`
                UPDATE presentations
                SET public_access = ?
                WHERE id = ? AND user_id = ?
            `).run(
                body.enabled ? 1 : 0,
                id,
                request.user!.id
            );

            if (!result.changes) {
                return reply.code(404).send({
                    error: 'Presentation not found'
                });
            }

            return reply.send({
                publicAccess: body.enabled
            });
        }
    });

    app.get('/:id/view', {
        handler: async (request, reply) => {
            reply.header('Cache-Control', 'no-store');

            const { id } = request.params as { id: string };

            const presentation = prepare(`
                SELECT id, name, data, user_id, public_access
                FROM presentations
                WHERE id = ?
            `).get(id) as ViewRecord | undefined;

            if (!presentation) {
                return reply.code(404).send({
                    error: 'Presentation not found'
                });
            }

            if (!presentation.public_access) {
                const authorization = request.headers.authorization;

                const user = authorization?.startsWith('Bearer ')
                    ? readAuthToken(authorization.slice(7))
                    : null;

                if (!user) {
                    return reply.code(401).send({
                        error: 'Sign in to view this presentation'
                    });
                }

                const hasAccess = presentation.user_id === user.id ||
                    Boolean(prepare(`
                        SELECT 1
                        FROM presentation_access
                        WHERE presentation_id = ? AND user_id = ?
                    `).get(id, user.id));

                if (!hasAccess) {
                    return reply.code(403).send({
                        error: 'You do not have access to this presentation'
                    });
                }
            }

            return reply.send({
                id: presentation.id,
                name: presentation.name,
                data: presentation.data
            });
        }
    });
}