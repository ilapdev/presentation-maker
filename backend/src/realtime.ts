import type { FastifyInstance } from 'fastify';
import type { IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';

import jwt from 'jsonwebtoken';
import WebSocket, { WebSocketServer } from 'ws';

import { SECRET } from './config.js';
import { prepare } from './db.js';

type AccessRole = 'owner' | 'editor' | 'viewer';

type Session = {
    userId: string;
    presentationId: string;
    token: string;
    alive: boolean;
};

type PresentationRecord = {
    id: string;
    name: string;
    data: string;
    revision: number;
};

type ChangeSource = {
    clientId: string;
    requestId: string;
};

type JoinMessage = {
    type: 'join';
    presentationId: string;
    token: string;
};

type AuthUser = {
    id: string;
    email: string;
};

const sessions = new Map<WebSocket, Session>();

function readUser(token: string): AuthUser | null {
    try {
        const decoded = jwt.verify(token, SECRET, {
            algorithms: ['HS256']
        });

        if (
            typeof decoded !== 'object' ||
            decoded === null ||
            typeof decoded.id !== 'string' ||
            typeof decoded.email !== 'string'
        ) {
            return null;
        }

        return {
            id: decoded.id,
            email: decoded.email
        };
    } catch {
        return null;
    }
}

function readRole(
    presentationId: string,
    userId: string
): AccessRole | null {
    const result = prepare(`
        SELECT
            CASE
                WHEN p.user_id = ? THEN 'owner'
                ELSE a.role
            END AS role
        FROM presentations p
        LEFT JOIN presentation_access a
            ON a.presentation_id = p.id
            AND a.user_id = ?
        WHERE p.id = ?
    `).get(userId, userId, presentationId) as
        | { role: AccessRole | null }
        | undefined;

    return result?.role ?? null;
}

function readPresentation(presentationId: string) {
    const record = prepare(`
        SELECT id, name, data, revision
        FROM presentations
        WHERE id = ?
    `).get(presentationId) as PresentationRecord | undefined;

    if (!record) return null;

    return {
        revision: record.revision,
        presentation: {
            ...JSON.parse(record.data),
            id: record.id,
            name: record.name
        }
    };
}

function send(socket: WebSocket, message: unknown) {
    if (socket.readyState !== WebSocket.OPEN) return;

    if (socket.bufferedAmount > 2 * 1024 * 1024) {
        socket.close(1013, 'Connection is too slow');
        return;
    }

    socket.send(JSON.stringify(message));
}

function closeWithError(
    socket: WebSocket,
    code: string,
    message: string
) {
    send(socket, {
        type: 'error',
        code,
        message
    });

    socket.close(1008, message);
}

function checkSession(
    socket: WebSocket,
    session: Session
): AccessRole | null {
    const user = readUser(session.token);

    if (!user || user.id !== session.userId) {
        closeWithError(
            socket,
            'UNAUTHORIZED',
            'Authentication expired'
        );

        return null;
    }

    const role = readRole(
        session.presentationId,
        session.userId
    );

    if (!role) {
        closeWithError(
            socket,
            'ACCESS_DENIED',
            'Presentation access denied'
        );

        return null;
    }

    return role;
}

function sendSnapshot(
    socket: WebSocket,
    session: Session,
    role: AccessRole,
    change?: ChangeSource
) {
    const snapshot = readPresentation(session.presentationId);

    if (!snapshot) {
        closeWithError(
            socket,
            'NOT_FOUND',
            'Presentation not found'
        );

        return;
    }

    send(socket, {
        type: 'presentation',
        role,
        ...snapshot,
        ...change
    });
}

function isJoinMessage(value: unknown): value is JoinMessage {
    if (!value || typeof value !== 'object') return false;

    const message = value as Record<string, unknown>;

    return (
        message.type === 'join' &&
        typeof message.presentationId === 'string' &&
        message.presentationId.length > 0 &&
        message.presentationId.length <= 200 &&
        typeof message.token === 'string' &&
        message.token.length > 0 &&
        message.token.length <= 8192
    );
}

export function publishPresentation(
    presentationId: string,
    change?: ChangeSource
) {
    for (const [socket, session] of sessions) {
        if (session.presentationId !== presentationId) continue;

        const role = checkSession(socket, session);

        if (role) {
            sendSnapshot(socket, session, role, change);
        }
    }
}

export function publishComments(presentationId: string) {
    for (const [socket, session] of sessions) {
        if (session.presentationId !== presentationId) continue;
        if (!checkSession(socket, session)) continue;

        send(socket, {
            type: 'comments-changed',
            presentationId
        });
    }
}

export function refreshPresentationAccess(
    presentationId: string
) {
    for (const [socket, session] of sessions) {
        if (session.presentationId !== presentationId) continue;

        const role = checkSession(socket, session);

        if (role) {
            send(socket, {
                type: 'access-changed',
                role
            });
        }
    }
}

export function registerRealtime(app: FastifyInstance) {
    const server = new WebSocketServer({
        noServer: true,
        maxPayload: 16 * 1024,
        perMessageDeflate: false
    });

    const allowedOrigins = new Set(
        (process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173')
            .split(',')
            .map(origin => origin.trim())
            .filter(Boolean)
    );

    function handleUpgrade(
        request: IncomingMessage,
        socket: Duplex,
        head: Buffer
    ) {
        const pathname = new URL(
            request.url ?? '/',
            'http://localhost'
        ).pathname;

        if (pathname !== '/api/realtime') {
            socket.destroy();
            return;
        }

        const origin = request.headers.origin;

        if (!origin || !allowedOrigins.has(origin)) {
            socket.write(
                'HTTP/1.1 403 Forbidden\r\n' +
                'Connection: close\r\n\r\n'
            );

            socket.destroy();
            return;
        }

        server.handleUpgrade(request, socket, head, client => {
            server.emit('connection', client, request);
        });
    }

    app.server.on('upgrade', handleUpgrade);

    server.on('error', error => {
        app.log.error(
            { err: error },
            'Realtime server failed'
        );
    });

    server.on('connection', socket => {
        const authTimeout = setTimeout(() => {
            closeWithError(
                socket,
                'AUTH_REQUIRED',
                'Authentication required'
            );
        }, 5000);

        socket.on('pong', () => {
            const session = sessions.get(socket);

            if (session) {
                session.alive = true;
            }
        });

        socket.on('message', (data, isBinary) => {
            try {
                if (isBinary) {
                    closeWithError(
                        socket,
                        'INVALID_MESSAGE',
                        'Text messages are required'
                    );

                    return;
                }

                const message: unknown = JSON.parse(
                    data.toString()
                );

                if (sessions.has(socket)) {
                    send(socket, {
                        type: 'error',
                        code: 'UNSUPPORTED_MESSAGE',
                        message: 'Unsupported message type'
                    });

                    return;
                }

                if (!isJoinMessage(message)) {
                    closeWithError(
                        socket,
                        'INVALID_MESSAGE',
                        'Join message is required'
                    );

                    return;
                }

                const user = readUser(message.token);

                if (!user) {
                    closeWithError(
                        socket,
                        'UNAUTHORIZED',
                        'Invalid authentication'
                    );

                    return;
                }

                const role = readRole(
                    message.presentationId,
                    user.id
                );

                if (!role) {
                    closeWithError(
                        socket,
                        'ACCESS_DENIED',
                        'Presentation access denied'
                    );

                    return;
                }

                const session: Session = {
                    userId: user.id,
                    presentationId: message.presentationId,
                    token: message.token,
                    alive: true
                };

                sessions.set(socket, session);
                clearTimeout(authTimeout);

                sendSnapshot(socket, session, role);
            } catch (error) {
                app.log.error(
                    { err: error },
                    'Realtime message failed'
                );

                closeWithError(
                    socket,
                    'INVALID_MESSAGE',
                    'Cannot process message'
                );
            }
        });

        socket.on('close', () => {
            clearTimeout(authTimeout);
            sessions.delete(socket);
        });

        socket.on('error', error => {
            app.log.error(
                { err: error },
                'Realtime connection failed'
            );
        });
    });

    const heartbeat = setInterval(() => {
        for (const [socket, session] of sessions) {
            try {
                if (socket.readyState !== WebSocket.OPEN) {
                    continue;
                }

                if (!session.alive) {
                    socket.terminate();
                    continue;
                }

                if (!checkSession(socket, session)) continue;

                session.alive = false;
                socket.ping();
            } catch (error) {
                app.log.error(
                    { err: error },
                    'Realtime heartbeat failed'
                );

                socket.terminate();
            }
        }
    }, 15000);

    app.addHook('preClose', async () => {
        clearInterval(heartbeat);
        app.server.off('upgrade', handleUpgrade);

        for (const socket of server.clients) {
            socket.terminate();
        }

        await new Promise<void>(resolve => {
            server.close(() => resolve());
        });
    });
}