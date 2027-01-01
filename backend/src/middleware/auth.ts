import fp from 'fastify-plugin';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import createError from '@fastify/error';
import { readAuthToken } from '../services/authTokens.js';


const UnauthorizedError = createError('UNAUTHORIZED', '%s', 401);

async function authenticateUser(
    request: FastifyRequest
): Promise<void> {
    const authorizationHeader = request.headers.authorization;

    if (!authorizationHeader?.startsWith('Bearer ')) {
        throw UnauthorizedError('No token provided');
    }

    const token = authorizationHeader.slice(7);
    const user = readAuthToken(token);

    if (!user) {
        throw UnauthorizedError('Invalid token');
    }

    request.user = user;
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