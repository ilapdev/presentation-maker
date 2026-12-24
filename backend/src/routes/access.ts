import type { FastifyInstance } from 'fastify';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import { prepare } from '../db.js';

export function registerAccess(app: FastifyInstance) {
    prepare(`
        CREATE TABLE IF NOT EXISTS presentation_access (
            presentation_id TEXT NOT NULL REFERENCES presentations(id) ON DELETE CASCADE,
            user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            role TEXT NOT NULL CHECK (role IN ('viewer', 'editor')),
            PRIMARY KEY (presentation_id, user_id)
        )
    `).run();

    app.get('/:id/access', async (request, reply) => {
        await app.authenticate(request);

        const { id } = request.params as {
            id: string;
        };

        const { user } = request as AuthenticatedRequest;

        const access = prepare(`
            SELECT
                CASE
                    WHEN p.user_id = ? THEN 'owner'
                    ELSE a.role
                END AS role
            FROM presentations p
            LEFT JOIN presentation_access a
                ON a.presentation_id = p.id
                AND a.user_id = ?
            WHERE p.id = ?
        `).get(user.id, user.id, id) as {
            role: string | null;
        } | undefined;

        if (!access?.role) {
            return reply.code(404).send({
                error: 'Access denied'
            });
        }

        const members = access.role === 'owner'
            ? prepare(`
                SELECT u.email, a.role
                FROM presentation_access a
                JOIN users u ON u.id = a.user_id
                WHERE a.presentation_id = ?
                ORDER BY u.email
            `).all(id)
            : [];

        return {
            role: access.role,
            members
        };
    });

    app.put('/:id/access', async (request, reply) => {
        await app.authenticate(request);

        const { id } = request.params as {
            id: string;
        };

        const { user } = request as AuthenticatedRequest;

        const body = request.body as {
            email?: string;
            role?: string;
        } | null;

        const owner = prepare(`
            SELECT id
            FROM presentations
            WHERE id = ? AND user_id = ?
        `).get(id, user.id);

        if (!owner) {
            return reply.code(403).send({
                error: 'Only the owner can manage access'
            });
        }

        if (
            typeof body?.email !== 'string' ||
            !body.email.trim() ||
            !['viewer', 'editor', 'remove'].includes(body.role ?? '')
        ) {
            return reply.code(400).send({
                error: 'Invalid email or role'
            });
        }

        const member = prepare(`
            SELECT id
            FROM users
            WHERE email = ?
        `).get(body.email.trim()) as {
            id: string;
        } | undefined;

        if (!member) {
            return reply.code(404).send({
                error: 'Account not found'
            });
        }

        if (member.id === user.id) {
            return reply.code(400).send({
                error: 'Already owner'
            });
        }

        if (body.role === 'remove') {
            prepare(`
                DELETE FROM presentation_access
                WHERE presentation_id = ? AND user_id = ?
            `).run(id, member.id);
        } else {
            prepare(`
                INSERT INTO presentation_access (
                    presentation_id,
                    user_id,
                    role
                )
                VALUES (?, ?, ?)
                ON CONFLICT (presentation_id, user_id)
                DO UPDATE SET role = excluded.role
            `).run(id, member.id, body.role);
        }

        return {
            ok: true
        };
    });
}