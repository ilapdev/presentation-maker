import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { prepare } from '../db.js';
import { publishComments } from '../realtime.js';

interface CreateCommentBody {
    presentationId: string;
    slideId: string;
    text: string;
    x: number;
    y: number;
    parentId?: string;
}

interface PresentationRecord {
    id: string;
    data: string;
}

interface ParentCommentRecord {
    id: string;
    x: number;
    y: number;
    resolved: number;
}

interface CommentRow {
    id: string;
    presentationId: string;
    slideId: string;
    userId: string;
    authorEmail: string;
    text: string;
    x: number;
    y: number;
    createdAt: string;
    resolved: number;
    parentId: string | null;
}

function parseSlides(data: string): { slides: { id: string }[] } | null {
    try {
        return JSON.parse(data) as { slides: { id: string }[] };
    } catch {
        return null;
    }
}

function accessCondition(requireEditor: boolean): string {
    return `
        AND (
            user_id = ?
            OR id IN (
                SELECT presentation_id
                FROM presentation_access
                WHERE user_id = ?
                ${requireEditor ? "AND role = 'editor'" : ''}
            )
        )
    `;
}


function getCommentPresentationId(commentId: string) {
    const comment = prepare(`
        SELECT presentation_id
        FROM comments
        WHERE id = ?
    `).get(commentId) as
        | { presentation_id: string }
        | undefined;

    return comment?.presentation_id;
}

async function commentRoutes(app: FastifyInstance): Promise<void> {
    app.get(
        '/:presentationId',
        {
            preHandler: [app.authenticate]
        },
        async (request, reply) => {
            const user = request.user;

            if (!user) {
                return reply.status(401).send({ error: 'Unauthorized' });
            }

            const { presentationId } = request.params as {
                presentationId: string;
            };

            const presentation = prepare(`
            SELECT id
            FROM presentations
            WHERE id = ?
            ${accessCondition(false)}
        `).get(presentationId, user.id, user.id);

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
        `).all(presentationId) as CommentRow[];

            return reply.send(
                comments.map(comment => ({
                    ...comment,
                    resolved: Boolean(comment.resolved)
                }))
            );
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

            const body = request.body as CreateCommentBody | undefined;

            if (
                !body ||
                typeof body.presentationId !== 'string' ||
                typeof body.slideId !== 'string' ||
                typeof body.text !== 'string' ||
                !body.text.trim() ||
                body.text.length > 5000 ||
                !Number.isFinite(body.x) ||
                !Number.isFinite(body.y) ||
                body.x < 0 ||
                body.x > 1 ||
                body.y < 0 ||
                body.y > 1 ||
                (body.parentId !== undefined &&
                    (typeof body.parentId !== 'string' || !body.parentId.trim()))
            ) {
                return reply.status(400).send({
                    error: 'Invalid comment data'
                });
            }

            const presentation = prepare(`
            SELECT id, data
            FROM presentations
            WHERE id = ?
            ${accessCondition(true)}
        `).get(body.presentationId, user.id, user.id) as PresentationRecord | undefined;

            if (!presentation) {
                return reply.status(404).send({
                    error: 'Presentation not found'
                });
            }

            const data = parseSlides(presentation.data);

            if (!data || !Array.isArray(data.slides)) {
                return reply.status(500).send({
                    error: 'Presentation data is corrupted'
                });
            }

            const slideExists = data.slides.some(slide => slide?.id === body.slideId);

            if (!slideExists) {
                return reply.status(404).send({
                    error: 'Slide not found'
                });
            }

            let x = body.x;
            let y = body.y;
            let parentId: string | null = null;

            if (body.parentId !== undefined) {
                const parentComment = prepare(`
                SELECT id, x, y, resolved
                FROM comments
                WHERE id = ?
                AND presentation_id = ?
                AND slide_id = ?
                AND parent_id IS NULL
            `).get(body.parentId, body.presentationId, body.slideId) as
                    ParentCommentRecord | undefined;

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
                presentationId: body.presentationId,
                slideId: body.slideId,
                userId: user.id,
                authorEmail: user.email,
                text: body.text.trim(),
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
    );

    app.patch(
        '/:id/position',
        {
            preHandler: [app.authenticate]
        },
        async (request, reply) => {
            const user = request.user;

            if (!user) {
                return reply.status(401).send({ error: 'Unauthorized' });
            }

            const { id } = request.params as {
                id: string;
            };

            const body = request.body as
                | {
                      x: number;
                      y: number;
                  }
                | undefined;

            if (
                !body ||
                !Number.isFinite(body.x) ||
                body.x < 0 ||
                body.x > 1 ||
                !Number.isFinite(body.y) ||
                body.y < 0 ||
                body.y > 1
            ) {
                return reply.status(400).send({
                    error: 'Invalid position'
                });
            }

            const parent = prepare(`
            SELECT c.id
            FROM comments c
            JOIN presentations p ON p.id = c.presentation_id
            WHERE c.id = ?
            AND c.parent_id IS NULL
            AND c.resolved = 0
            AND c.user_id = ?
            AND (
                p.user_id = ?
                OR p.id IN (
                    SELECT presentation_id
                    FROM presentation_access
                    WHERE user_id = ?
                    AND role = 'editor'
                )
            )
        `).get(id, user.id, user.id, user.id);

            if (!parent) {
                return reply.status(404).send({
                    error: 'Comment not found'
                });
            }

            prepare(`
                UPDATE comments
                SET x = ?, y = ?
                WHERE id = ? OR parent_id = ?
            `).run(body.x, body.y, id, id);

            const presentationId = getCommentPresentationId(id);

            if (presentationId) {
                publishComments(presentationId);
            }

            return reply.status(200).send({
                id,
                x: body.x,
                y: body.y
            });
        }
    );

    app.patch(
        '/:id',
        {
            preHandler: [app.authenticate]
        },
        async (request, reply) => {
            const user = request.user;

            if (!user) {
                return reply.status(401).send({ error: 'Unauthorized' });
            }

            const { id } = request.params as {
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
        `).run(id, user.id, user.id, user.id);

            if (result.changes === 0) {
                return reply.status(404).send({
                    error: 'Comment not found'
                });
            }

            const presentationId = getCommentPresentationId(id);

            if (presentationId) {
                publishComments(presentationId);
            }
            return reply.status(200).send({
                id,
                resolved: true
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

            const { id } = request.params as {
                id: string;
            };
            const presentationId = getCommentPresentationId(id);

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
            `).run(id, user.id, user.id, user.id);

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
    );
}

export default commentRoutes;
