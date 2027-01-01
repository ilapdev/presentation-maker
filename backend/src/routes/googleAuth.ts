import type { FastifyInstance } from 'fastify';
import { randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { db, prepare } from '../db.js';
import { createAuthToken } from '../services/authTokens.js';

import {
    SALT_ROUNDS,
    TOKEN_LIFETIME,
    MAX_GOOGLE_CODE_LENGTH
} from '../define/auth.js';

interface GoogleUser {
    id: string;
    email: string;
    token_version?: number;
}

interface GoogleUserData {
    sub: string;
    email: string;
    email_verified: boolean;
}

export function registerGoogleAuth(app: FastifyInstance): void {
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

    const frontendOrigin =
        process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173';

    if (!googleClientId) {
        throw new Error('GOOGLE_CLIENT_ID is missing in backend/.env');
    }

    if (!googleClientSecret) {
        throw new Error('GOOGLE_CLIENT_SECRET is missing in backend/.env');
    }

    const googleClient = new OAuth2Client(
        googleClientId,
        googleClientSecret,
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

        const requestBody = request.body as {
            code?: string;
        } | undefined;

        if (
            typeof requestBody?.code !== 'string' ||
            !requestBody.code ||
            requestBody.code.length > MAX_GOOGLE_CODE_LENGTH
        ) {
            return reply.status(400).send({
                error: 'Invalid Google authorization code'
            });
        }

        let googleUserData: GoogleUserData | undefined;

        try {
            const { tokens } = await googleClient.getToken({
                code: requestBody.code,
                redirect_uri: frontendOrigin
            });

            if (!tokens.id_token) {
                throw new Error('Google ID token is missing');
            }

            const loginTicket = await googleClient.verifyIdToken({
                idToken: tokens.id_token,
                audience: googleClientId
            });

            googleUserData = loginTicket.getPayload() as
                GoogleUserData | undefined;
        } catch {
            app.log.warn('Google token exchange failed');

            return reply.status(401).send({
                error: 'Google sign-in failed'
            });
        }

        if (
            !googleUserData?.sub ||
            !googleUserData.email ||
            !googleUserData.email_verified
        ) {
            return reply.status(401).send({
                error: 'Google account could not be verified'
            });
        }

        const googleUserId = googleUserData.sub;

        let user = prepare(`
            SELECT users.id, users.email, users.token_version
            FROM google_accounts
            JOIN users ON users.id = google_accounts.user_id
            WHERE google_accounts.google_id = ?
        `).get(googleUserId) as GoogleUser | undefined;

        if (!user) {
            const email = googleUserData.email.trim().toLowerCase();

            const existingUser = prepare(`
                SELECT id
                FROM users
                WHERE email = ? COLLATE NOCASE
            `).get(email);

            if (existingUser) {
                return reply.status(409).send({
                    error: 'This email already has an account. Sign in with your password'
                });
            }

            const userId = randomUUID();
            const randomPassword = randomBytes(32).toString('hex');

            const passwordHash = await bcrypt.hash(
                randomPassword,
                SALT_ROUNDS
            );

            try {
                db.transaction(() => {
                    prepare(`
                        INSERT INTO users (id, email, password)
                        VALUES (?, ?, ?)
                    `).run(userId, email, passwordHash);

                    prepare(`
                        INSERT INTO google_accounts (google_id, user_id)
                        VALUES (?, ?)
                    `).run(googleUserId, userId);
                })();
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.message.includes('UNIQUE')
                ) {
                    return reply.status(409).send({
                        error: 'Account already exists. Try signing in again'
                    });
                }

                throw error;
            }

            user = {
                id: userId,
                email
            };
        }

        const token = createAuthToken(
            user,
            user.token_version ?? 0
        );

        reply.header('Cache-Control', 'no-store');

        return reply.status(200).send({
            token,
            user: {
                id: user.id,
                email: user.email
            }
        });
    });
}