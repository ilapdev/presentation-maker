import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { prepare } from '../db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

interface CreateCommentBody {
    presentationId: string;
    slideId: string;
    text: string;
    x: number;
    y: number;
}

interface PresentationRecord {
    id: string;
    data: string;
}

async function commentRoutes(app: FastifyInstance) {
    app.get('/:presentationId', async (request, reply) => {
        await app.authenticate(request);

        const user = (request as AuthenticatedRequest).user;
        const { presentationId } = request.params as {
            presentationId: string;
        };

        const presentation = prepare(`
            SELECT id FROM presentations
            WHERE id = ? AND user_id = ?
        `).get(presentationId, user.id);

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
        `).all(presentationId) as {
            resolved: number;
        }[];

        return reply.send(
            comments.map(comment => ({
                ...comment,
                resolved: Boolean(comment.resolved)
            }))
        );
    });

    app.post('/', async (request, reply) => {
        await app.authenticate(request);

        const user = (request as AuthenticatedRequest).user;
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
            body.y > 1
        ) {
            return reply.status(400).send({
                error: 'Invalid comment data'
            });
        }

        const presentation = prepare(`
            SELECT id, data FROM presentations
            WHERE id = ? AND user_id = ?
        `).get(
            body.presentationId,
            user.id
        ) as PresentationRecord | undefined;

        if (!presentation) {
            return reply.status(404).send({
                error: 'Presentation not found'
            });
        }

        const data = JSON.parse(presentation.data) as {
            slides: { id: string }[];
        };

        const slideExists = data.slides.some(
            slide => slide.id === body.slideId
        );

        if (!slideExists) {
            return reply.status(404).send({
                error: 'Slide not found'
            });
        }

        const comment = {
            id: randomUUID(),
            presentationId: body.presentationId,
            slideId: body.slideId,
            userId: user.id,
            authorEmail: user.email,
            text: body.text.trim(),
            x: body.x,
            y: body.y,
            createdAt: new Date().toISOString(),
            resolved: false,
            parentId: null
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
            null
        );

        return reply.status(201).send(comment);
    });

    app.patch('/:id', async (request, reply) => {
        await app.authenticate(request);

        const user = (request as AuthenticatedRequest).user;
        const { id } = request.params as { id: string };

        const result = prepare(`
            UPDATE comments
            SET resolved = 1
            WHERE id = ?
            AND user_id = ?
            AND presentation_id IN (
                SELECT id FROM presentations
                WHERE user_id = ?
            )
        `).run(id, user.id, user.id);

        if (result.changes === 0) {
            return reply.status(404).send({
                error: 'Comment not found'
            });
        }

        return reply.send({
            id,
            resolved: true
        });
    });

    app.delete('/:id', async (request, reply) => {
        await app.authenticate(request);

        const user = (request as AuthenticatedRequest).user;
        const { id } = request.params as { id: string };

        const result = prepare(`
            DELETE FROM comments
            WHERE id = ?
            AND user_id = ?
            AND presentation_id IN (
                SELECT id FROM presentations
                WHERE user_id = ?
            )
        `).run(id, user.id, user.id);

        if (result.changes === 0) {
            return reply.status(404).send({
                error: 'Comment not found'
            });
        }

        return reply.status(204).send();
    });
}

export default commentRoutes;