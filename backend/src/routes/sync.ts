import type { FastifyInstance } from 'fastify';

import { db, prepare } from '../db.js';
import {
    mergePresentation,
    isValidDocument
} from '../mergePresentation.js';
import type { SyncDocument } from '../mergePresentation.js';
import { publishPresentation } from '../realtime.js';

import {
    MAX_SYNC_BODY_SIZE,
    SYNC_ID_PATTERN
} from '../define/sync.js';
import type { UserRole } from '../domain/access.js';

interface PresentationRecord {
    id: string;
    name: string;
    data: string;
    revision: number;
}

interface SyncBody {
    clientId: string;
    requestId: string;
    base: SyncDocument;
    next: SyncDocument;
}

function getUserRole(
    presentationId: string,
    userId: string
): UserRole | null {
    const userAccess = prepare(`
        SELECT
            CASE
                WHEN presentation.user_id = ? THEN 'owner'
                ELSE access.role
            END AS role
        FROM presentations AS presentation
        LEFT JOIN presentation_access AS access
            ON access.presentation_id = presentation.id
            AND access.user_id = ?
        WHERE presentation.id = ?
    `).get(
        userId,
        userId,
        presentationId
    ) as { role: UserRole | null } | undefined;

    return userAccess?.role ?? null;
}

function getPresentationState(
    presentationId: string,
    userId: string,
    clientId?: string,
    requestId?: string
) {
    const presentation = prepare(`
        SELECT id, name, data, revision
        FROM presentations
        WHERE id = ?
    `).get(presentationId) as PresentationRecord;

    return {
        type: 'presentation',
        revision: presentation.revision,
        role: getUserRole(presentationId, userId),
        clientId,
        requestId,
        presentation: {
            ...JSON.parse(presentation.data),
            id: presentation.id,
            name: presentation.name
        }
    };
}

export function registerSyncRoutes(app: FastifyInstance) {
    const columns = prepare(`
        PRAGMA table_info(presentations)
    `).all() as { name: string }[];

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

    app.post('/:id/sync', {
        preHandler: [app.authenticate],
        bodyLimit: MAX_SYNC_BODY_SIZE,

        handler: async (request, reply) => {
            const { id: presentationId } = request.params as {
                id: string;
            };

            const currentUser = request.user;

            if (!currentUser) {
                return reply.code(401).send({
                    error: 'Unauthorized'
                });
            }

            const requestBody = request.body as SyncBody | undefined;

            if (
                !requestBody ||
                typeof requestBody.clientId !== 'string' ||
                typeof requestBody.requestId !== 'string' ||
                !SYNC_ID_PATTERN.test(requestBody.clientId) ||
                !SYNC_ID_PATTERN.test(requestBody.requestId) ||
                !isValidDocument(requestBody.base) ||
                !isValidDocument(requestBody.next) ||
                requestBody.base.id !== presentationId ||
                requestBody.next.id !== presentationId
            ) {
                return reply.code(400).send({
                    error: 'Invalid sync request'
                });
            }

            const saveChanges = db.transaction(() => {
                const role = getUserRole(
                    presentationId,
                    currentUser.id
                );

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

                const processedRequest = prepare(`
                    SELECT 1
                    FROM presentation_sync_requests
                    WHERE presentation_id = ?
                    AND user_id = ?
                    AND client_id = ?
                    AND request_id = ?
                `).get(
                    presentationId,
                    currentUser.id,
                    requestBody.clientId,
                    requestBody.requestId
                );

                if (processedRequest) {
                    return { status: 200 };
                }

                const currentState = getPresentationState(
                    presentationId,
                    currentUser.id
                );

                let mergedPresentation: SyncDocument;

                try {
                    mergedPresentation = mergePresentation(
                        requestBody.base,
                        requestBody.next,
                        currentState.presentation
                    );
                } catch (error) {
                    return {
                        status: 409,
                        error: error instanceof Error
                            ? error.message
                            : 'Concurrent change'
                    };
                }

                if (!isValidDocument(mergedPresentation)) {
                    return {
                        status: 400,
                        error: 'Invalid presentation'
                    };
                }

                const currentDate = new Date().toISOString();

                prepare(`
                    UPDATE presentations
                    SET name = ?,
                        data = ?,
                        revision = revision + 1,
                        updated_at = ?
                    WHERE id = ?
                `).run(
                    mergedPresentation.name,
                    JSON.stringify(mergedPresentation),
                    currentDate,
                    presentationId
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
                    presentationId,
                    currentUser.id,
                    requestBody.clientId,
                    requestBody.requestId
                );

                return { status: 200 };
            });

            const result = saveChanges();

            if (result.status === 409) {
                return reply.code(409).send({
                    ...getPresentationState(
                        presentationId,
                        currentUser.id
                    ),
                    error: result.error
                });
            }

            if (result.status !== 200) {
                return reply.code(result.status).send({
                    error: result.error
                });
            }

            publishPresentation(presentationId, {
                clientId: requestBody.clientId,
                requestId: requestBody.requestId
            });

            return reply.send(
                getPresentationState(
                    presentationId,
                    currentUser.id,
                    requestBody.clientId,
                    requestBody.requestId
                )
            );
        }
    });
}