import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { prepare } from '../db.js';
import { publishComments } from '../realtime.js';

const MAX_COMMENT_LENGTH = 5000;

interface CommentPosition {
    x: number;
    y: number;
}

interface CreateCommentBody extends CommentPosition {
    presentationId: string;
    slideId: string;
    text: string;
    parentId?: string;
}

interface PresentationData {
    id: string;
    data: string;
}

interface ParentComment extends CommentPosition {
    id: string;
    resolved: number;
}

interface Comment extends CommentPosition {
    id: string;
    presentationId: string;
    slideId: string;
    userId: string;
    authorEmail: string;
    text: string;
    createdAt: string;
    resolved: number;
    parentId: string | null;
}

function parsePresentationData(
    data: string
): { slides: { id: string }[] } | null {
    try {
        return JSON.parse(data) as { slides: { id: string }[] };
    } catch {
        return null;
    }
}

function getAccessCondition(editorOnly: boolean): string {
    return `
        AND (
            user_id = ?
            OR id IN (
                SELECT presentation_id
                FROM presentation_access
                WHERE user_id = ?
                ${editorOnly ? "AND role = 'editor'" : ''}
            )
        )
    `;
}

function getCommentPresentationId(
    commentId: string
): string | undefined {
    const comment = prepare(`
        SELECT presentation_id
        FROM comments
        WHERE id = ?
    `).get(commentId) as { presentation_id: string } | undefined;

    return comment?.presentation_id;
}

function isValidPosition(x: number, y: number): boolean {
    return (
        Number.isFinite(x) &&
        Number.isFinite(y) &&
        x >= 0 &&
        x <= 1 &&
        y >= 0 &&
        y <= 1
    );
}

async function registerCommentRoutes(
    app: FastifyInstance
): Promise<void> {
    app.get('/:presentationId', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const currentUser = request.user;

            if (!currentUser) {
                return reply.status(401).send({
                    error: 'Unauthorized'
                });
            }

            const { presentationId } = request.params as {
                presentationId: string;
            };

            const presentation = prepare(`
                SELECT id
                FROM presentations
                WHERE id = ?
                ${getAccessCondition(false)}
            `).get(
                presentationId,
                currentUser.id,
                currentUser.id
            );

            if (!presentation) {
                return reply.status(404).send({
                    error: 'Presentation not found'
                });
            }

            const comments = prepare(`
                SELECT
                    comments.id,
                    comments.presentation_id AS presentationId,
                    comments.slide_id AS slideId,
                    comments.user_id AS userId,
                    users.email AS authorEmail,
                    comments.text,
                    comments.x,
                    comments.y,
                    comments.created_at AS createdAt,
                    comments.resolved,
                    comments.parent_id AS parentId
                FROM comments
                JOIN users ON users.id = comments.user_id
                WHERE comments.presentation_id = ?
                ORDER BY comments.created_at ASC
            `).all(presentationId) as Comment[];

            return reply.send(
                comments.map(comment => ({
                    ...comment,
                    resolved: Boolean(comment.resolved)
                }))
            );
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
                CreateCommentBody | undefined;

            if (
                !requestBody ||
                typeof requestBody.presentationId !== 'string' ||
                typeof requestBody.slideId !== 'string' ||
                typeof requestBody.text !== 'string' ||
                !requestBody.text.trim() ||
                requestBody.text.length > MAX_COMMENT_LENGTH ||
                !isValidPosition(requestBody.x, requestBody.y)
            ) {
                return reply.status(400).send({
                    error: 'Invalid comment data'
                });
            }

            if (
                requestBody.parentId !== undefined &&
                (
                    typeof requestBody.parentId !== 'string' ||
                    !requestBody.parentId.trim()
                )
            ) {
                return reply.status(400).send({
                    error: 'Invalid comment data'
                });
            }

            const presentation = prepare(`
                SELECT id, data
                FROM presentations
                WHERE id = ?
                ${getAccessCondition(true)}
            `).get(
                requestBody.presentationId,
                currentUser.id,
                currentUser.id
            ) as PresentationData | undefined;

            if (!presentation) {
                return reply.status(404).send({
                    error: 'Presentation not found'
                });
            }

            const presentationData = parsePresentationData(
                presentation.data
            );

            if (
                !presentationData ||
                !Array.isArray(presentationData.slides)
            ) {
                return reply.status(500).send({
                    error: 'Presentation data is corrupted'
                });
            }

            const slideExists = presentationData.slides.some(
                slide => slide?.id === requestBody.slideId
            );

            if (!slideExists) {
                return reply.status(404).send({
                    error: 'Slide not found'
                });
            }

            let x = requestBody.x;
            let y = requestBody.y;
            let parentId: string | null = null;

            if (requestBody.parentId !== undefined) {
                const parentComment = prepare(`
                    SELECT id, x, y, resolved
                    FROM comments
                    WHERE id = ?
                    AND presentation_id = ?
                    AND slide_id = ?
                    AND parent_id IS NULL
                `).get(
                    requestBody.parentId,
                    requestBody.presentationId,
                    requestBody.slideId
                ) as ParentComment | undefined;

                if (!parentComment) {
                    return reply.status(404).send({
                        error: 'Parent comment not found'
                    });
                }

                if (parentComment.resolved) {
                    return reply.status(409).send({
                        error: 'Comment is resolved'
                    });
                }

                parentId = parentComment.id;
                x = parentComment.x;
                y = parentComment.y;
            }

            const comment = {
                id: randomUUID(),
                presentationId: requestBody.presentationId,
                slideId: requestBody.slideId,
                userId: currentUser.id,
                authorEmail: currentUser.email,
                text: requestBody.text.trim(),
                x,
                y,
                createdAt: new Date().toISOString(),
                resolved: false,
                parentId
            };

            prepare(`
                INSERT INTO comments (
                    id,
                    presentation_id,
                    slide_id,
                    user_id,
                    text,
                    x,
                    y,
                    created_at,
                    resolved,
                    parent_id
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                comment.id,
                comment.presentationId,
                comment.slideId,
                comment.userId,
                comment.text,
                comment.x,
                comment.y,
                comment.createdAt,
                0,
                comment.parentId
            );

            publishComments(comment.presentationId);

            return reply.status(201).send(comment);
        }
    });

    app.patch('/:id/position', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const currentUser = request.user;

            if (!currentUser) {
                return reply.status(401).send({
                    error: 'Unauthorized'
                });
            }

            const { id: commentId } = request.params as {
                id: string;
            };

            const requestBody = request.body as
                CommentPosition | undefined;

            if (
                !requestBody ||
                !isValidPosition(requestBody.x, requestBody.y)
            ) {
                return reply.status(400).send({
                    error: 'Invalid position'
                });
            }

            const parentComment = prepare(`
                SELECT comment.id
                FROM comments AS comment
                JOIN presentations AS presentation
                    ON presentation.id = comment.presentation_id
                WHERE comment.id = ?
                AND comment.parent_id IS NULL
                AND comment.resolved = 0
                AND comment.user_id = ?
                AND (
                    presentation.user_id = ?
                    OR presentation.id IN (
                        SELECT presentation_id
                        FROM presentation_access
                        WHERE user_id = ?
                        AND role = 'editor'
                    )
                )
            `).get(
                commentId,
                currentUser.id,
                currentUser.id,
                currentUser.id
            );

            if (!parentComment) {
                return reply.status(404).send({
                    error: 'Comment not found'
                });
            }

            prepare(`
                UPDATE comments
                SET x = ?, y = ?
                WHERE id = ? OR parent_id = ?
            `).run(
                requestBody.x,
                requestBody.y,
                commentId,
                commentId
            );

            const presentationId = getCommentPresentationId(
                commentId
            );

            if (presentationId) {
                publishComments(presentationId);
            }

            return reply.status(200).send({
                id: commentId,
                x: requestBody.x,
                y: requestBody.y
            });
        }
    });

    app.patch('/:id', {
        preHandler: [app.authenticate],

        handler: async (request, reply) => {
            const currentUser = request.user;

            if (!currentUser) {
                return reply.status(401).send({
                    error: 'Unauthorized'
                });
            }

            const { id: commentId } = request.params as {
                id: string;
            };

            const result = prepare(`
                UPDATE comments
                SET resolved = 1
                WHERE id = ?
                AND user_id = ?
                AND presentation_id IN (
                    SELECT id
                    FROM presentations
                    WHERE user_id = ?

                    UNION

                    SELECT presentation_id
                    FROM presentation_access
                    WHERE user_id = ?
                    AND role = 'editor'
                )
            `).run(
                commentId,
                currentUser.id,
                currentUser.id,
                currentUser.id
            );

            if (result.changes === 0) {
                return reply.status(404).send({
                    error: 'Comment not found'
                });
            }

            const presentationId = getCommentPresentationId(
                commentId
            );

            if (presentationId) {
                publishComments(presentationId);
            }

            return reply.status(200).send({
                id: commentId,
                resolved: true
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

            const { id: commentId } = request.params as {
                id: string;
            };

            const presentationId = getCommentPresentationId(
                commentId
            );

            const result = prepare(`
                DELETE FROM comments
                WHERE id = ?
                AND user_id = ?
                AND presentation_id IN (
                    SELECT id
                    FROM presentations
                    WHERE user_id = ?

                    UNION

                    SELECT presentation_id
                    FROM presentation_access
                    WHERE user_id = ?
                    AND role = 'editor'
                )
            `).run(
                commentId,
                currentUser.id,
                currentUser.id,
                currentUser.id
            );

            if (result.changes === 0) {
                return reply.status(404).send({
                    error: 'Comment not found'
                });
            }

            if (presentationId) {
                publishComments(presentationId);
            }

            return reply.status(204).send();
        }
    });
}

export default registerCommentRoutes;