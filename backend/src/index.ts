import Fastify from 'fastify';
import type {
    FastifyError,
    FastifyRequest,
    FastifyReply
} from 'fastify';

import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import staticFiles from '@fastify/static';
import multipart from '@fastify/multipart';

import registerAuthentication from './middleware/auth.js';
import { prepareUploads, uploadsPath } from './middleware/upload.js';

import registerAuthRoutes from './routes/auth.js';
import registerPresentationRoutes from './routes/presentations.js';
import registerCommentRoutes from './routes/comments.js';

import { registerRealtime } from './realtime.js';
import { PORT, HOST, FRONTEND_ORIGIN } from './config/config.js';
import registerProfileRoutes from './routes/profile.js';

await prepareUploads();

const app = Fastify({
    logger: true
});

await app.register(cors, {
    origin: FRONTEND_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With'
    ]
});

await app.register(helmet, {
    crossOriginResourcePolicy: {
        policy: 'cross-origin'
    }
});

await app.register(staticFiles, {
    root: uploadsPath,
    prefix: '/uploads/'
});

await app.register(multipart);

await registerAuthentication(app);

app.setErrorHandler((
    error: FastifyError,
    _request: FastifyRequest,
    reply: FastifyReply
) => {
    if (error.code === 'FST_REQ_FILE_TOO_LARGE') {
        return reply.status(413).send({
            error: 'File is too large'
        });
    }

    app.log.error(error);

    const statusCode = error.statusCode ?? 500;

    return reply.status(statusCode).send({
        error: statusCode >= 500
            ? 'Internal server error'
            : error.message
    });
});

await app.register(registerCommentRoutes, {
    prefix: '/api/comments'
});

await app.register(registerAuthRoutes, {
    prefix: '/api/auth'
});

await app.register(registerPresentationRoutes, {
    prefix: '/api/presentations'
});

await app.register(registerProfileRoutes, {
    prefix: '/api/profile'
});

registerRealtime(app);

await app.listen({
    port: PORT,
    host: HOST
});