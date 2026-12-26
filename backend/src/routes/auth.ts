import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { prepare } from '../db.js';
import { registerGoogleAuth } from './googleAuth.js';
import { SECRET } from '../config.js';

const SALT_ROUNDS = 10;
const TOKEN_EXPIRES = '7d';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


const DUMMY_HASH =
    '$2b$10$C6UzMDM.H6dfI/f/IKcEe.O1cVp7VFOmzOwy3OaFqDkqOxA6FqVbK';

interface User {
    id: string;
    email: string;
    password: string;
}

export default async function authRoutes(app: FastifyInstance): Promise<void> {
    registerGoogleAuth(app);

    app.post('/register', async (request, reply) => {
        const body = request.body as {
            email?: string;
            password?: string;
        } | undefined;

        const email = typeof body?.email === 'string'
            ? body.email.trim().toLowerCase()
            : '';
        const password = body?.password;

        if (
            !email ||
            !EMAIL_RE.test(email) ||
            typeof password !== 'string' ||
            password.length < 6
        ) {
            return reply.status(400).send({
                error: 'Valid email and password of at least 6 characters are required'
            });
        }

        const existing = prepare(
            'SELECT id FROM users WHERE email = ?'
        ).get(email);

        if (existing) {
            return reply.status(409).send({
                error: 'Email already registered'
            });
        }

        const hash = await bcrypt.hash(password, SALT_ROUNDS);
        const id = randomUUID();

        try {
            prepare(
                'INSERT INTO users (id, email, password) VALUES (?, ?, ?)'
            ).run(id, email, hash);
        } catch (err) {
            if (err instanceof Error && err.message.includes('UNIQUE')) {
                return reply.status(409).send({
                    error: 'Email already registered'
                });
            }

            throw err;
        }

        const token = jwt.sign(
            { id, email },
            SECRET,
            { expiresIn: TOKEN_EXPIRES }
        );

        return reply.status(201).send({
            token,
            user: { id, email }
        });
    });

    app.post('/login', async (request, reply) => {
        const body = request.body as {
            email?: string;
            password?: string;
        } | undefined;

        const email = typeof body?.email === 'string'
            ? body.email.trim().toLowerCase()
            : '';
        const password = body?.password;

        if (
            typeof email !== 'string' ||
            !email ||
            typeof password !== 'string' ||
            !password
        ) {
            return reply.status(400).send({
                error: 'Email and password are required'
            });
        }

        const user = prepare(
            'SELECT id, email, password FROM users WHERE email = ?'
        ).get(email) as User | undefined;

        if (!user) {
            await bcrypt.compare(password, DUMMY_HASH);

            return reply.status(401).send({
                error: 'Invalid credentials'
            });
        }

        const valid = await bcrypt.compare(password, user.password);

        if (!valid) {
            return reply.status(401).send({
                error: 'Invalid credentials'
            });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            SECRET,
            { expiresIn: TOKEN_EXPIRES }
        );

        return reply.status(200).send({
            token,
            user: {
                id: user.id,
                email: user.email
            }
        });
    });
}
