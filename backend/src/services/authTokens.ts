import jwt from 'jsonwebtoken';

import { prepare } from '../db.js';
import { SECRET } from '../config/config.js';
import { TOKEN_LIFETIME } from '../define/auth.js';

import type { AuthUser } from '../domain/auth.js';

type StoredUser = AuthUser & {
    token_version: number;
};

export function createAuthToken(
    user: AuthUser,
    tokenVersion: number
): string {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            tokenVersion
        },
        SECRET,
        {
            algorithm: 'HS256',
            expiresIn: TOKEN_LIFETIME
        }
    );
}

export function readAuthToken(token: string): AuthUser | null {
    try {
        const payload = jwt.verify(token, SECRET, {
            algorithms: ['HS256']
        });

        if (
            typeof payload !== 'object' ||
            payload === null ||
            typeof payload.id !== 'string' ||
            typeof payload.email !== 'string'
        ) {
            return null;
        }

        const tokenVersion = payload.tokenVersion ?? 0;

        if (
            !Number.isSafeInteger(tokenVersion) ||
            tokenVersion < 0
        ) {
            return null;
        }

        const user = prepare(`
            SELECT id, email, token_version
            FROM users
            WHERE id = ?
        `).get(payload.id) as StoredUser | undefined;

        if (!user || user.token_version !== tokenVersion) {
            return null;
        }

        return {
            id: user.id,
            email: user.email
        };
    } catch {
        return null;
    }
}