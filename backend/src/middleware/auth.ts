import type { FastifyInstance, FastifyRequest } from 'fastify';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET ?? '';

if (!SECRET) {
    throw new Error('JWT_SECRET is not configured');
}

export interface AuthenticatedRequest extends FastifyRequest {
    user: {
        id: string;
        email: string;
    };
}

export async function authPlugin(fastify: FastifyInstance): Promise<void> {
    fastify.decorate('authenticate', async function (request: FastifyRequest) {
        const authHeader = request.headers.authorization;

        if (!authHeader?.startsWith('Bearer ')) {
            throw Object.assign(new Error('No token provided'), {
                statusCode: 401
            });
        }

        const token = authHeader.slice(7);

        try {
            const decoded = jwt.verify(token, SECRET) as {
                id: string;
                email: string;
            };

            (request as AuthenticatedRequest).user = decoded;
        } catch {
            throw Object.assign(new Error('Invalid token'), {
                statusCode: 401
            });
        }
    });
}

declare module 'fastify' {
    interface FastifyInstance {
        authenticate: (request: FastifyRequest) => Promise<void>;
    }
}