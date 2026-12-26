import fp from 'fastify-plugin';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import jwt from 'jsonwebtoken';
import createError from '@fastify/error';
import { SECRET } from '../config.js';

const Unauthorized = createError('UNAUTHORIZED', '%s', 401);

async function authenticate(request: FastifyRequest): Promise<void> {
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        throw Unauthorized('No token provided');
    }

    const token = authHeader.slice(7);

    try {
        const decoded = jwt.verify(token, SECRET, { algorithms: ['HS256'] }) as Record<string, unknown>;

        if (
            typeof decoded !== 'object' ||
            decoded === null ||
            typeof decoded.id !== 'string' ||
            typeof decoded.email !== 'string'
        ) {
            throw Unauthorized('Invalid token payload');
        }

        const { id, email } = decoded;

        request.user = { id, email };
    } catch (err) {
        throw Unauthorized('Invalid token');
    }
}

async function authPlugin(fastify: FastifyInstance): Promise<void> {
    fastify.decorate('authenticate', authenticate);
}

export default fp(authPlugin, { name: 'auth' });

declare module 'fastify' {
    interface FastifyRequest {
        user?: { id: string; email: string };
    }
    interface FastifyInstance {
        authenticate: (request: FastifyRequest) => Promise<void>;
    }
}
