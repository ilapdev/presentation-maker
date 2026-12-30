import type { FastifyInstance } from 'fastify';
import { prepare } from '../db.js';
import { refreshPresentationAccess } from '../realtime.js';

interface MemberRow {
    email: string;
    role: 'viewer' | 'editor';
}

export function registerAccess(app: FastifyInstance) {
    prepare(`
        CREATE TABLE IF NOT EXISTS presentation_access (
            presentation_id TEXT NOT NULL REFERENCES presentations(id) ON DELETE CASCADE,
            user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            role TEXT NOT NULL CHECK (role IN ('viewer', 'editor')),
            PRIMARY KEY (presentation_id, user_id)
        )
    `).run();

    app.get('/:id/access', {
        preHandler: [app.authenticate],
        handler: async (request, reply) => {
            const { id } = request.params as { id: string };
            const user = request.user; 

            if (!user) {
                return reply.code(401).send({ error: 'Unauthorized' });
            }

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
            `).get(user.id, user.id, id) as { role: 'owner' | 'editor' | 'viewer' | null } | undefined;

            if (!access?.role) {
                return reply.code(404).send({ error: 'Access denied' });
            }

            const members = access.role === 'owner'
                ? prepare(`
                    SELECT u.email, a.role
                    FROM presentation_access a
                    JOIN users u ON u.id = a.user_id
                    WHERE a.presentation_id = ?
                    ORDER BY u.email
                `).all(id) as MemberRow[]
                : [];

            return reply.send({
                role: access.role,
                members
            });
        }
    });

    app.put('/:id/access', {
        preHandler: [app.authenticate],
        handler: async (request, reply) => {
            const { id } = request.params as { id: string };
            const { user } = request;
            const body = request.body as { email?: string; role?: string } | undefined;

            if (!user) {
                return reply.code(401).send({ error: 'Unauthorized' });
            }

            if (!body || typeof body.email !== 'string' || !body.email.trim()) {
                return reply.code(400).send({ error: 'Invalid email' });
            }

            const email = body.email.trim().toLowerCase();
            const role = body.role as 'viewer' | 'editor' | 'remove' | undefined;

            if (!['viewer', 'editor', 'remove'].includes(role ?? '')) {
                return reply.code(400).send({ error: 'Invalid role' });
            }

            const ownerCheck = prepare(`
                SELECT id
                FROM presentations
                WHERE id = ? AND user_id = ?
            `).get(id, user.id);

            if (!ownerCheck) {
                return reply.code(403).send({ error: 'Only the owner can manage access' });
            }

            const member = prepare(`
                SELECT id
                FROM users
                WHERE email = ?
            `).get(email) as { id: string } | undefined;

            if (!member) {
                return reply.code(404).send({ error: 'Account not found' });
            }

            if (member.id === user.id) {
                return reply.code(400).send({ error: 'You cannot modify your own access this way' });
            }

            if (role === 'remove') {
                prepare(`
                    DELETE FROM presentation_access
                    WHERE presentation_id = ? AND user_id = ?
                `).run(id, member.id);
            } else {
                prepare(`
                    INSERT INTO presentation_access (presentation_id, user_id, role)
                    VALUES (?, ?, ?)
                    ON CONFLICT (presentation_id, user_id) DO UPDATE SET role = excluded.role
                `).run(id, member.id, role);
            }

            refreshPresentationAccess(id);
            return reply.code(200).send({ ok: true });
        }
    });
}