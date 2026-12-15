import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prepare } from '../db.js';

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

export default async function authRoutes(app: FastifyInstance): Promise<void> {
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