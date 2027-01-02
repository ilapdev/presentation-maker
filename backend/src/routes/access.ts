import type { FastifyInstance } from 'fastify';
import { prepare } from '../db.js';
import { refreshPresentationAccess } from '../realtime.js';
import type { MemberRole, UserRole } from '../domain/access.js';

interface Member {
    email: string;
    role: MemberRole;
}

interface UserAccess {
    role: 'owner' | MemberRole | null;
    public_access: number;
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
            const { id: presentationId } = request.params as { id: string };
            const currentUser = request.user;

            if (!currentUser) {
                return reply.code(401).send({
                    error: 'Unauthorized'
                });
            }

            const userAccess = prepare(`
                SELECT
                    CASE
                        WHEN presentation.user_id = ? THEN 'owner'
                        ELSE access.role
                    END AS role
                FROM presentations AS presentation,
                presentation.public_access,
                LEFT JOIN presentation_access AS access
                    ON access.presentation_id = presentation.id
                    AND access.user_id = ?
                WHERE presentation.id = ?
                
            `).get(
                currentUser.id,
                currentUser.id,
                presentationId
            ) as UserAccess | undefined;
            

            if (!userAccess?.role) {
                return reply.code(404).send({
                    error: 'Access denied'
                });
            }

            let members: Member[] = [];

            if (userAccess.role === 'owner') {
                members = prepare(`
                    SELECT account.email, access.role
                    FROM presentation_access AS access
                    JOIN users AS account
                        ON account.id = access.user_id
                    WHERE access.presentation_id = ?
                    ORDER BY account.email
                `).all(presentationId) as Member[];
            }

            return reply.send({
                role: userAccess.role,
                publicAccess: Boolean(userAccess.public_access),
                members
            });
        }
    });

    app.put('/:id/access', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const { id: presentationId } = request.params as { id: string };
            const currentUser = request.user;

            const requestBody = request.body as {
                email?: string;
                role?: string;
            } | undefined;

            if (!currentUser) {
                return reply.code(401).send({
                    error: 'Unauthorized'
                });
            }

            if (
                !requestBody ||
                typeof requestBody.email !== 'string' ||
                !requestBody.email.trim()
            ) {
                return reply.code(400).send({
                    error: 'Invalid email'
                });
            }

            const email = requestBody.email.trim().toLowerCase();
            const role = requestBody.role;

            if (role !== 'viewer' && role !== 'remove') {
                return reply.code(400).send({
                    error: 'Only viewing access can be granted'
                });
            }

            const presentation = prepare(`
                SELECT id
                FROM presentations
                WHERE id = ? AND user_id = ?
            `).get(presentationId, currentUser.id);

            if (!presentation) {
                return reply.code(403).send({
                    error: 'Only the owner can manage access'
                });
            }

            const member = prepare(`
                SELECT id
                FROM users
                WHERE email = ?
            `).get(email) as { id: string } | undefined;

            if (!member) {
                return reply.code(404).send({
                    error: 'Account not found'
                });
            }

            if (member.id === currentUser.id) {
                return reply.code(400).send({
                    error: 'You cannot modify your own access this way'
                });
            }

            if (role === 'remove') {
                prepare(`
                    DELETE FROM presentation_access
                    WHERE presentation_id = ? AND user_id = ?
                `).run(presentationId, member.id);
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
                `).run(presentationId, member.id, role);
            }

            refreshPresentationAccess(presentationId);

            return reply.code(200).send({
                ok: true
            });
        }
    });
}