import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prepare } from '../db.js';
import { registerGoogleAuth } from './googleAuth.js';

const SECRET = process.env.JWT_SECRET ?? '';
const SALT_ROUNDS = 10;
const TOKEN_EXPIRES = '7d';

if (!SECRET) {
    throw new Error('JWT_SECRET is not configured');
}

interface User {
    id: string;
    email: string;
    password: string;
}

async function getGoogleNonce(): Promise<{
    attemptId: string;
    nonce: string;
}> {
    const response = await fetch(`${API_BASE}/auth/google/nonce`, {
        method: 'POST'
    });

    if (!response.ok) {
        throw new Error('Failed to prepare Google sign-in');
    }

    return await response.json();
}

async function loginWithGoogle(
    credential: string,
    attemptId: string
): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE}/auth/google`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            credential,
            attemptId
        })
    });

    if (!response.ok) {
        const data = await response.json();

        throw new Error(data.error ?? 'Google sign-in failed');
    }

    const data: AuthResponse = await response.json();

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    return data;
}

export default async function authRoutes(app: FastifyInstance): Promise<void> {
    registerGoogleAuth(app);
    app.post('/register', async (request, reply) => {
        const body = request.body as {
            email: string;
            password: string;
        } | undefined;

        const email = body?.email;
        const password = body?.password;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email ||
            !password
        ) {
            return reply.status(400).send({
                error: 'Email and password are required'
            });
        }

        if (password.length < 6) {
            return reply.status(400).send({
                error: 'Password must be at least 6 characters'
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

        const id = crypto.randomUUID();

        prepare(
            'INSERT INTO users (id, email, password) VALUES (?, ?, ?)'
        ).run(id, email, hash);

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
            email: string;
            password: string;
        } | undefined;

        const email = body?.email;
        const password = body?.password;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email ||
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

        return {
            token,
            user: {
                id: user.id,
                email: user.email
            }
        };
    });
}