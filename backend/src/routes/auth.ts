import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';

import { prepare } from '../db.js';
import { registerGoogleAuth } from './googleAuth.js';
import { createAuthToken } from '../services/authTokens.js';

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DUMMY_PASSWORD_HASH =
    '$2b$10$C6UzMDM.H6dfI/f/IKcEe.O1cVp7VFOmzOwy3OaFqDkqOxA6FqVbK';

interface UserRecord {
    id: string;
    email: string;
    password: string;
    tokenVersion: number;
}

interface AuthBody {
    email?: string;
    password?: string;
}

export default async function registerAuthRoutes(
    app: FastifyInstance
): Promise<void> {
    registerGoogleAuth(app);

    app.post('/register', async (request, reply) => {
        const requestBody = request.body as AuthBody | undefined;

        const email = typeof requestBody?.email === 'string'
            ? requestBody.email.trim().toLowerCase()
            : '';

        const password = requestBody?.password;

        if (
            !email ||
            !EMAIL_PATTERN.test(email) ||
            typeof password !== 'string' ||
            password.length < MIN_PASSWORD_LENGTH
        ) {
            return reply.status(400).send({
                error: 'Valid email and password of at least 6 characters are required'
            });
        }

        const existingUser = prepare(`
            SELECT id
            FROM users
            WHERE email = ?
        `).get(email);

        if (existingUser) {
            return reply.status(409).send({
                error: 'Email already registered'
            });
        }

        const passwordHash = await bcrypt.hash(
            password,
            SALT_ROUNDS
        );

        const userId = randomUUID();

        try {
            prepare(`
                INSERT INTO users (id, email, password)
                VALUES (?, ?, ?)
            `).run(userId, email, passwordHash);
        } catch (error) {
            if (
                error instanceof Error &&
                error.message.includes('UNIQUE')
            ) {
                return reply.status(409).send({
                    error: 'Email already registered'
                });
            }

            throw error;
        }

        const token = createAuthToken({
            id: userId,
            email
        }, 0);

        reply.header('Cache-Control', 'no-store');

        return reply.status(201).send({
            token,
            user: {
                id: userId,
                email
            }
        });
    });

    app.post('/login', async (request, reply) => {
        const requestBody = request.body as AuthBody | undefined;

        const email = typeof requestBody?.email === 'string'
            ? requestBody.email.trim().toLowerCase()
            : '';

        const password = requestBody?.password;

        if (
            !email ||
            typeof password !== 'string' ||
            !password
        ) {
            return reply.status(400).send({
                error: 'Email and password are required'
            });
        }

        const user = prepare(`
            SELECT
                id,
                email,
                password,
                token_version AS tokenVersion
            FROM users
            WHERE email = ?
        `).get(email) as UserRecord | undefined;

        if (!user) {
            await bcrypt.compare(
                password,
                DUMMY_PASSWORD_HASH
            );

            return reply.status(401).send({
                error: 'Invalid credentials'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return reply.status(401).send({
                error: 'Invalid credentials'
            });
        }

        const token = createAuthToken({
            id: user.id,
            email: user.email
        }, user.tokenVersion);

        reply.header('Cache-Control', 'no-store');

        return reply.status(200).send({
            token,
            user: {
                id: user.id,
                email: user.email
            }
        });
    });
}