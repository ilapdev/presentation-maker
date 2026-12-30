import Fastify, { type FastifyError, type FastifyRequest, type FastifyReply } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import staticPlugin from '@fastify/static';
import multipart from '@fastify/multipart';
import authPlugin from './middleware/auth.js';
import { prepareUploads, uploadsPath } from './middleware/upload.js';
import authRoutes from './routes/auth.js';
import presentationRoutes from './routes/presentations.js';
import commentRoutes from './routes/comments.js';
import { registerRealtime } from './realtime.js';


await prepareUploads();

const app = Fastify({
    logger: true
});

await app.register(cors, {
    origin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
});

await app.register(helmet, {
    crossOriginResourcePolicy: {
        policy: 'cross-origin'
    }
});

await app.register(staticPlugin, {
    root: uploadsPath,
    prefix: '/uploads/'
});

await app.register(multipart);

await authPlugin(app);

app.setErrorHandler((error: FastifyError, _request: FastifyRequest, reply: FastifyReply) => {
    if (error.code === 'FST_REQ_FILE_TOO_LARGE') {
        return reply.status(413).send({ error: 'File is too large' });
    }

    app.log.error(error);

    const statusCode = error.statusCode ?? 500;

    return reply.status(statusCode).send({
        error: statusCode >= 500 ? 'Internal server error' : error.message
    });
});

await app.register(commentRoutes, {
    prefix: '/api/comments'
});

await app.register(authRoutes, {
    prefix: '/api/auth'
});

await app.register(presentationRoutes, {
    prefix: '/api/presentations'
});

registerRealtime(app);

const PORT = Number(process.env.PORT || 3000);

await app.listen({
    port: PORT,
    host: '0.0.0.0'
});
