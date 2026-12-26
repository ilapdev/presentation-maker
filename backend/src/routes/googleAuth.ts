import type { FastifyInstance } from 'fastify';
import { randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { db, prepare } from '../db.js';
import { SECRET } from '../config.js';

interface GoogleUser {
    id: string;
    email: string;
}

interface GooglePayload {
    sub: string;
    email: string;
    email_verified: boolean;
}

export function registerGoogleAuth(app: FastifyInstance): void {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const frontendOrigin =
        process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173';

    if (!clientId) {
        throw new Error('GOOGLE_CLIENT_ID is missing in backend/.env');
    }

    if (!clientSecret) {
        throw new Error('GOOGLE_CLIENT_SECRET is missing in backend/.env');
    }

    const googleClient = new OAuth2Client(
        clientId,
        clientSecret,
        frontendOrigin
    );

    prepare(`
        CREATE TABLE IF NOT EXISTS google_accounts (
            google_id TEXT PRIMARY KEY,
            user_id TEXT UNIQUE NOT NULL
                REFERENCES users(id) ON DELETE CASCADE
        )
    `).run();

    app.post('/google/code', async (request, reply) => {
        if (
            request.headers.origin !== frontendOrigin ||
            request.headers['x-requested-with'] !== 'XMLHttpRequest'
        ) {
            return reply.status(403).send({
                error: 'Invalid request origin'
            });
        }

        const body = request.body as {
            code?: string;
        } | undefined;

        if (
            typeof body?.code !== 'string' ||
            !body.code ||
            body.code.length > 4096
        ) {
            return reply.status(400).send({
                error: 'Invalid Google authorization code'
            });
        }

        let payload: GooglePayload | null | undefined;

        try {
            const { tokens } = await googleClient.getToken({
                code: body.code,
                redirect_uri: frontendOrigin
            });

            if (!tokens.id_token) {
                throw new Error('Google ID token is missing');
            }

            const ticket = await googleClient.verifyIdToken({
                idToken: tokens.id_token,
                audience: clientId
            });

            payload = ticket.getPayload() as GooglePayload | undefined;
        } catch (err) {
            app.log.warn(err, 'Google token exchange failed');

            return reply.status(401).send({
                error: 'Google sign-in failed'
            });
        }

        if (
            !payload?.sub ||
            !payload.email ||
            !payload.email_verified
        ) {
            return reply.status(401).send({
                error: 'Google account could not be verified'
            });
        }

        let user = prepare(`
            SELECT users.id, users.email
            FROM google_accounts
            JOIN users ON users.id = google_accounts.user_id
            WHERE google_accounts.google_id = ?
        `).get(payload.sub) as GoogleUser | undefined;

        if (!user) {
            const email = payload.email.trim().toLowerCase();

            const existing = prepare(`
                SELECT id FROM users
                WHERE email = ? COLLATE NOCASE
            `).get(email);

            if (existing) {
                return reply.status(409).send({
                    error: 'This email already has an account. Sign in with your password'
                });
            }

            const id = randomUUID();
            const password = randomBytes(32).toString('hex');
            const hash = await bcrypt.hash(password, 10);

            try {
                db.transaction(() => {
                    prepare(`
                        INSERT INTO users (id, email, password)
                        VALUES (?, ?, ?)
                    `).run(id, email, hash);

                    prepare(`
                        INSERT INTO google_accounts (google_id, user_id)
                        VALUES (?, ?)
                    `).run(payload!.sub, id);
                })();
            } catch (err) {
                if (err instanceof Error && err.message.includes('UNIQUE')) {
                    return reply.status(409).send({
                        error: 'Account already exists. Try signing in again'
                    });
                }

                throw err;
            }

            user = { id, email };
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            SECRET,
            { expiresIn: '7d' }
        );

        reply.header('Cache-Control', 'no-store');

        return reply.status(200).send({
            token,
            user
        });
    });
}
