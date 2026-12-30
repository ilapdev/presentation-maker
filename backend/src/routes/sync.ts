import type { FastifyInstance } from 'fastify';
import { db, prepare } from '../db.js';
import {
    mergePresentation,
    validDocument
} from '../mergePresentation.js';
import type { SyncDocument } from '../mergePresentation.js';
import { publishPresentation } from '../realtime.js';

type PresentationRecord = {
    id: string;
    name: string;
    data: string;
    revision: number;
};

type SyncBody = {
    clientId: string;
    requestId: string;
    base: SyncDocument;
    next: SyncDocument;
};

function getRole(presentationId: string, userId: string) {
    const result = prepare(`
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
    `).get(userId, userId, presentationId) as
        | { role: 'owner' | 'editor' | 'viewer' | null }
        | undefined;

    return result?.role ?? null;
}

function readSnapshot(
    id: string,
    userId: string,
    clientId?: string,
    requestId?: string
) {
    const record = prepare(`
        SELECT id, name, data, revision
        FROM presentations
        WHERE id = ?
    `).get(id) as PresentationRecord;

    return {
        type: 'presentation',
        revision: record.revision,
        role: getRole(id, userId),
        clientId,
        requestId,
        presentation: {
            ...JSON.parse(record.data),
            id: record.id,
            name: record.name
        }
    };
}

export function registerSyncRoutes(app: FastifyInstance) {
    const columns = prepare(
        'PRAGMA table_info(presentations)'
    ).all() as { name: string }[];

    if (!columns.some(column => column.name === 'revision')) {
        prepare(`
            ALTER TABLE presentations
            ADD COLUMN revision INTEGER NOT NULL DEFAULT 0
        `).run();
    }

    prepare(`
        CREATE TABLE IF NOT EXISTS presentation_sync_requests (
            presentation_id TEXT NOT NULL
                REFERENCES presentations(id) ON DELETE CASCADE,
            user_id TEXT NOT NULL
                REFERENCES users(id) ON DELETE CASCADE,
            client_id TEXT NOT NULL,
            request_id TEXT NOT NULL,
            PRIMARY KEY (
                presentation_id,
                user_id,
                client_id,
                request_id
            )
        )
    `).run();

    app.post(
        '/:id/sync',
        {
            preHandler: [app.authenticate],
            bodyLimit: 5 * 1024 * 1024
        },
        async (request, reply) => {
            const { id } = request.params as { id: string };
            const user = request.user;

            if (!user) {
                return reply.code(401).send({
                    error: 'Unauthorized'
                });
            }

            const body = request.body as SyncBody | undefined;
            const validId = /^[a-zA-Z0-9-]{1,100}$/;

            if (
                !body ||
                typeof body.clientId !== 'string' ||
                typeof body.requestId !== 'string' ||
                !validId.test(body.clientId) ||
                !validId.test(body.requestId) ||
                !validDocument(body.base) ||
                !validDocument(body.next) ||
                body.base.id !== id ||
                body.next.id !== id
            ) {
                return reply.code(400).send({
                    error: 'Invalid sync request'
                });
            }

            const save = db.transaction(() => {
                const role = getRole(id, user.id);

                if (!role) {
                    return {
                        status: 404,
                        error: 'Access denied'
                    };
                }

                if (role === 'viewer') {
                    return {
                        status: 403,
                        error: 'Editing is not allowed'
                    };
                }

                const processed = prepare(`
                    SELECT 1
                    FROM presentation_sync_requests
                    WHERE presentation_id = ?
                    AND user_id = ?
                    AND client_id = ?
                    AND request_id = ?
                `).get(
                    id,
                    user.id,
                    body.clientId,
                    body.requestId
                );

                if (processed) {
                    return { status: 200 };
                }

                const current = readSnapshot(id, user.id);

                let merged: SyncDocument;

                try {
                    merged = mergePresentation(
                        body.base,
                        body.next,
                        current.presentation
                    );
                } catch (error) {
                    return {
                        status: 409,
                        error:
                            error instanceof Error
                                ? error.message
                                : 'Concurrent change'
                    };
                }

                if (!validDocument(merged)) {
                    return {
                        status: 400,
                        error: 'Invalid presentation'
                    };
                }

                prepare(`
                    UPDATE presentations
                    SET name = ?,
                        data = ?,
                        revision = revision + 1,
                        updated_at = ?
                    WHERE id = ?
                `).run(
                    merged.name,
                    JSON.stringify(merged),
                    new Date().toISOString(),
                    id
                );

                prepare(`
                    INSERT INTO presentation_sync_requests (
                        presentation_id,
                        user_id,
                        client_id,
                        request_id
                    )
                    VALUES (?, ?, ?, ?)
                `).run(
                    id,
                    user.id,
                    body.clientId,
                    body.requestId
                );

                return { status: 200 };
            });

            const result = save();

            if (result.status === 409) {
                return reply.code(409).send({
                    ...readSnapshot(id, user.id),
                    error: result.error
                });
            }

            if (result.status !== 200) {
                return reply.code(result.status).send({
                    error: result.error
                });
            }

            publishPresentation(id, {
                clientId: body.clientId,
                requestId: body.requestId
            });

            return reply.send(
                readSnapshot(
                    id,
                    user.id,
                    body.clientId,
                    body.requestId
                )
            );
        }
    );
}