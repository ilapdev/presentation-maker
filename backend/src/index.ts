import Fastify from 'fastify';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync } from 'node:fs';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import staticPlugin from '@fastify/static';
import { authPlugin } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import presentationRoutes from './routes/presentations.js';
import commentRoutes from './routes/comments.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const uploadsPath = join(__dirname, '..', 'uploads');

mkdirSync(join(uploadsPath, 'presentations'), {
    recursive: true
});

const app = Fastify({
    logger: true
});

await app.register(cors, {
    origin: 'http://localhost:5173',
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

app.addContentTypeParser(
    'multipart/form-data',
    (request, _payload, done) => {
        done(null);
    }
);

await app.register(staticPlugin, {
    root: uploadsPath,
    prefix: '/uploads/'
});

await app.register(commentRoutes, {
    prefix: '/api/comments'
});

await authPlugin(app);

app.register(authRoutes, {
    prefix: '/api/auth'
});

app.register(presentationRoutes, {
    prefix: '/api/presentations'
});

const PORT = Number(process.env.PORT || 3000);

await app.listen({
    port: PORT,
    host: '0.0.0.0'
});

console.log(`Server running on http://localhost:${PORT}`);