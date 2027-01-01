import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import rateLimit from '@fastify/rate-limit';

import { prepare } from '../db.js';
import { SALT_ROUNDS } from '../define/auth.js';

type ProfileRecord = {
    id: string;
    email: string;
    password: string;
    tokenVersion: number;
    createdAt: string | null;
    hasGoogleAccount: number;
};

type ReceivedComment = {
    id: string;
    text: string;
    authorEmail: string;
    presentationName: string;
    createdAt: string | null;
    isReply: number;
};

function readProfile(
    userId: string
): ProfileRecord | undefined {
    return prepare(`
        SELECT
            u.id,
            u.email,
            u.password,
            u.token_version AS tokenVersion,
            strftime(
                '%Y-%m-%dT%H:%M:%fZ',
                u.created_at
            ) AS createdAt,
            EXISTS (
                SELECT 1
                FROM google_accounts g
                WHERE g.user_id = u.id
            ) AS hasGoogleAccount
        FROM users u
        WHERE u.id = ?
    `).get(userId) as ProfileRecord | undefined;
}

export default async function registerProfileRoutes(
    app: FastifyInstance
): Promise<void> {
    await app.register(rateLimit, {
        global: false
    });

    app.addHook('preHandler', app.authenticate);

    app.addHook('onRequest', async (_request, reply) => {
        reply.header('Cache-Control', 'no-store');
    });

    app.get('/', async (request, reply) => {
        const user = request.user
            ? readProfile(request.user.id)
            : undefined;

        if (!user) {
            return reply.code(401).send({
                error: 'Сеанс завершён. Войдите заново.'
            });
        }

        return reply.send({
            id: user.id,
            userName: user.email.split('@')[0] || user.email,
            email: user.email,
            createdAt: user.createdAt,
            loginMethod: user.hasGoogleAccount
                ? 'google'
                : 'password',
            canChangePassword: !user.hasGoogleAccount
        });
    });

    app.get('/comments', async (request, reply) => {
        const user = request.user;

        if (!user) {
            return reply.code(401).send({
                error: 'Требуется вход.'
            });
        }

        const query = request.query as {
            offset?: string;
        };

        const offset = Number(query.offset ?? 0);

        if (!Number.isSafeInteger(offset) || offset < 0) {
            return reply.code(400).send({
                error: 'Некорректная страница.'
            });
        }

        const pageSize = 20;

        const comments = prepare(`
            SELECT
                c.id,
                c.text,
                author.email AS authorEmail,
                p.name AS presentationName,
                strftime(
                    '%Y-%m-%dT%H:%M:%fZ',
                    c.created_at
                ) AS createdAt,
                CASE
                    WHEN parent.user_id = ? THEN 1
                    ELSE 0
                END AS isReply
            FROM comments c
            JOIN users author ON author.id = c.user_id
            JOIN presentations p ON p.id = c.presentation_id
            LEFT JOIN comments parent
                ON parent.id = c.parent_id
                AND parent.presentation_id = c.presentation_id
            WHERE c.user_id <> ?
                AND (
                    p.user_id = ?
                    OR parent.user_id = ?
                )
                AND (
                    p.user_id = ?
                    OR EXISTS (
                        SELECT 1
                        FROM presentation_access a
                        WHERE a.presentation_id = p.id
                        AND a.user_id = ?
                    )
                )
            ORDER BY
                julianday(c.created_at) DESC,
                c.id DESC
            LIMIT ? OFFSET ?
        `).all(
            user.id,
            user.id,
            user.id,
            user.id,
            user.id,
            user.id,
            pageSize + 1,
            offset
        ) as ReceivedComment[];

        return reply.send({
            comments: comments.slice(0, pageSize).map(comment => ({
                ...comment,
                isReply: Boolean(comment.isReply)
            })),
            nextOffset: comments.length > pageSize
                ? offset + pageSize
                : null
        });
    });

    app.patch('/password', {
        bodyLimit: 4096,
        preHandler: app.rateLimit({
            max: 5,
            timeWindow: '15 minutes',
            keyGenerator: request =>
                request.user?.id ?? request.ip
        })
    }, async (request, reply) => {
        const user = request.user
            ? readProfile(request.user.id)
            : undefined;

        if (!user) {
            return reply.code(401).send({
                error: 'Сеанс завершён. Войдите заново.'
            });
        }

        if (user.hasGoogleAccount) {
            return reply.code(403).send({
                error: 'Пароль Google меняется в Google-аккаунте.'
            });
        }

        const body = request.body as {
            currentPassword?: unknown;
            newPassword?: unknown;
        } | undefined;

        if (
            typeof body?.currentPassword !== 'string' ||
            typeof body.newPassword !== 'string' ||
            !body.currentPassword ||
            body.currentPassword.length > 1024
        ) {
            return reply.code(400).send({
                error: 'Введите текущий и новый пароль.'
            });
        }

        const {
            currentPassword,
            newPassword
        } = body;

        if (Array.from(newPassword).length < 15) {
            return reply.code(400).send({
                error: 'Новый пароль должен содержать минимум 15 символов.'
            });
        }

        if (Buffer.byteLength(newPassword, 'utf8') > 72) {
            return reply.code(400).send({
                error: 'Новый пароль слишком длинный. Сократите его.'
            });
        }

        const isCurrentPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isCurrentPasswordValid) {
            return reply.code(400).send({
                error: 'Текущий пароль указан неверно.'
            });
        }

        const isSamePassword = await bcrypt.compare(
            newPassword,
            user.password
        );

        if (isSamePassword) {
            return reply.code(400).send({
                error: 'Новый пароль должен отличаться от текущего.'
            });
        }

        const passwordHash = await bcrypt.hash(
            newPassword,
            SALT_ROUNDS
        );

        const result = prepare(`
            UPDATE users
            SET
                password = ?,
                token_version = token_version + 1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
                AND password = ?
                AND token_version = ?
        `).run(
            passwordHash,
            user.id,
            user.password,
            user.tokenVersion
        );

        if (!result.changes) {
            return reply.code(409).send({
                error: 'Данные аккаунта изменились. Войдите заново.'
            });
        }

        return reply.code(204).send();
    });
}