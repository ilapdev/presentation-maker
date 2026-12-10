import Fastify from 'fastify';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import staticPlugin from '@fastify/static';
import { authPlugin } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import presentationRoutes from './routes/presentations.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = Fastify({
    logger: true
});

await app.register(cors, {
    origin: 'http://localhost:5173'
});

await app.register(helmet);

await app.register(staticPlugin, {
    root: join(__dirname, '..', 'uploads'),
    prefix: '/uploads/'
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