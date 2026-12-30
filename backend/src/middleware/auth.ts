import fp from 'fastify-plugin';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import jwt from 'jsonwebtoken';
import createError from '@fastify/error';
import { SECRET } from '../config/config.js';


const UnauthorizedError = createError('UNAUTHORIZED', '%s', 401);

async function authenticateUser(
    request: FastifyRequest
): Promise<void> {
    const authorizationHeader = request.headers.authorization;

    if (!authorizationHeader?.startsWith('Bearer ')) {
        throw UnauthorizedError('No token provided');
    }

    const token = authorizationHeader.slice(7);

    try {
        const tokenData = jwt.verify(token, SECRET, {
            algorithms: ['HS256']
        });

        if (
            typeof tokenData !== 'object' ||
            tokenData === null ||
            typeof tokenData.id !== 'string' ||
            typeof tokenData.email !== 'string'
        ) {
            throw UnauthorizedError('Invalid token payload');
        }

        request.user = {
            id: tokenData.id,
            email: tokenData.email
        };
    } catch {
        throw UnauthorizedError('Invalid token');
    }
}

async function registerAuthentication(
    fastify: FastifyInstance
): Promise<void> {
    fastify.decorate('authenticate', authenticateUser);
}

export default fp(registerAuthentication, {
    name: 'auth'
});

declare module 'fastify' {
    interface FastifyRequest {
        user?: {
            id: string;
            email: string;
        };
    }

    interface FastifyInstance {
        authenticate: (
            request: FastifyRequest
        ) => Promise<void>;
    }
}