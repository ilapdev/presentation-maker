import { store } from '../store';
import { getToken } from './auth';
import { PresentationSchema } from '../schemas/presentation';
import type { Presentation } from '../types/presentation';

import {
    applyRealtimePresentation
} from '../store/slices/presentationSlice';

import { rebaseHistory } from '../store/slices/historySlice';
import { fetchComments } from '../store/slices/commentsSlice';

import {
    mergePresentation,
    sameValue
} from './mergePresentation';

type Connection =
    | 'connecting'
    | 'online'
    | 'offline'
    | 'conflict'
    | 'denied';

export type RealtimeStatus = {
    connection: Connection;
    status: 'idle' | 'saving' | 'saved' | 'error';
    dirty: boolean;
};

type Snapshot = {
    type: 'presentation';
    revision: number;
    role: 'owner' | 'editor' | 'viewer';
    presentation: Presentation;
    clientId?: string;
    requestId?: string;
};

type PendingRequest = {
    clientId: string;
    requestId: string;
    base: Presentation;
    next: Presentation;
};

const API_BASE =
    import.meta.env.VITE_API_URL ??
    'http://localhost:3000/api';

const listeners = new Set<() => void>();

let status: RealtimeStatus = {
    connection: 'connecting',
    status: 'saved',
    dirty: false
};

let active: RealtimeClient | null = null;

export function subscribeRealtime(listener: () => void) {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

export function getRealtimeStatus() {
    return status;
}

function updateStatus(value: RealtimeStatus) {
    status = value;
    listeners.forEach(listener => listener());
}

class RealtimeClient {
    private readonly clientId = crypto.randomUUID();

    private confirmed: Presentation;
    private draft: Presentation;
    private revision = -1;

    private socket: WebSocket | null = null;
    private connection: Connection = 'connecting';

    private pending: PendingRequest | null = null;
    private conflictBase: Presentation | null = null;

    private applying = false;
    private stopped = false;

    private saveTimer: number | undefined;
    private reconnectTimer: number | undefined;
    private reconnectDelay = 1000;

    private unsubscribe: () => void;

    constructor(
        private readonly id: string,
        initial: Presentation,
        private readonly readOnly: boolean,
        private readonly onDenied: () => void,
        private readonly onViewOnly: () => void
    ) {
        this.confirmed = initial;
        this.draft = initial;

        this.unsubscribe = store.subscribe(() => {
            if (this.applying || this.stopped) return;

            const next =
                store.getState().presentation.presentation;

            if (
                !next ||
                next.id !== this.id ||
                next === this.draft
            ) {
                return;
            }

            this.draft = next;
            this.notify();
            this.scheduleSave();
        });

        window.addEventListener(
            'beforeunload',
            this.handleBeforeUnload
        );
    }

    start() {
        this.connect();
    }

    private get dirty() {
        return !sameValue(this.confirmed, this.draft);
    }

    private notify() {
        if (active !== this) return;

        updateStatus({
            connection: this.connection,
            dirty: this.dirty,
            status:
                this.connection === 'conflict' ||
                this.connection === 'denied' ||
                this.connection === 'offline'
                    ? 'error'
                    : this.pending
                      ? 'saving'
                      : this.dirty
                        ? 'idle'
                        : 'saved'
        });
    }

    private handleBeforeUnload = (event: BeforeUnloadEvent) => {
        if (!this.dirty && !this.pending) return;

        event.preventDefault();
        event.returnValue = '';
    };

    private deny() {
        this.connection = 'denied';
        this.notify();
        this.onDenied();
        this.dispose();
    }

    private connect() {
        if (this.stopped) return;

        this.connection = 'connecting';
        this.notify();

        const url = new URL(
            `${API_BASE.replace(/\/$/, '')}/realtime`,
            window.location.origin
        );

        url.protocol =
            url.protocol === 'https:' ? 'wss:' : 'ws:';

        const socket = new WebSocket(url);
        this.socket = socket;

        socket.onopen = () => {
            const token = getToken();

            if (!token) {
                this.deny();
                return;
            }

            socket.send(JSON.stringify({
                type: 'join',
                presentationId: this.id,
                token
            }));
        };

        socket.onmessage = event => {
            if (this.stopped) return;

            try {
                const message = JSON.parse(event.data);

                if (message.type === 'presentation') {
                    this.receive(message);
                    return;
                }

                if (
                    message.type === 'comments-changed' &&
                    !this.readOnly
                ) {
                    void store.dispatch(fetchComments(this.id));
                    return;
                }

                if (message.type === 'access-changed') {
                    if (
                        message.role === 'viewer' &&
                        !this.readOnly
                    ) {
                        this.onViewOnly();
                    }

                    return;
                }

                if (message.type === 'error') {
                    this.deny();
                }
            } catch {
                socket.close();
            }
        };

        socket.onerror = () => {
            socket.close();
        };

        socket.onclose = () => {
            if (this.stopped || this.connection === 'denied') {
                return;
            }

            this.socket = null;

            if (!this.conflictBase) {
                this.connection = 'offline';
            }

            this.notify();

            this.reconnectTimer = window.setTimeout(
                () => this.connect(),
                this.reconnectDelay
            );

            this.reconnectDelay = Math.min(
                this.reconnectDelay * 2,
                10000
            );
        };
    }

    private apply(presentation: Presentation) {
        this.draft = presentation;

        if (
            active !== this ||
            store.getState().presentation.presentation?.id !== this.id
        ) {
            return;
        }

        this.applying = true;

        try {
            store.dispatch(
                applyRealtimePresentation(presentation)
            );
        } finally {
            this.applying = false;
        }
    }

    private receive(message: Snapshot) {
        if (
            !Number.isSafeInteger(message.revision) ||
            message.revision < 0
        ) {
            throw new Error('Invalid revision');
        }

        const parsed = PresentationSchema.safeParse(
            message.presentation
        );

        if (!parsed.success || parsed.data.id !== this.id) {
            throw new Error('Invalid presentation');
        }

        if (message.role === 'viewer' && !this.readOnly) {
            this.onViewOnly();
            return;
        }

        if (message.revision <= this.revision) return;

        const remote = parsed.data;

        const ownRequest =
            this.pending &&
            message.clientId === this.clientId &&
            message.requestId === this.pending.requestId;

        const base = ownRequest
            ? this.pending!.next
            : this.confirmed;

        if (active === this) {
            store.dispatch(rebaseHistory({
                base,
                remote
            }));
        }

        this.confirmed = remote;
        this.revision = message.revision;
        this.reconnectDelay = 1000;

        if (this.conflictBase) {
            this.connection = 'conflict';
            this.notify();
            return;
        }

        try {
            const merged = mergePresentation(
                base,
                this.draft,
                remote
            ) as Presentation;

            this.apply(merged);
            this.connection = 'online';
        } catch {
            this.conflictBase = base;
            this.connection = 'conflict';
        }

        this.notify();
        this.scheduleSave();
    }

    private scheduleSave() {
        if (
            this.stopped ||
            this.readOnly ||
            this.pending ||
            this.saveTimer !== undefined ||
            this.connection !== 'online' ||
            !this.dirty
        ) {
            return;
        }

        this.saveTimer = window.setTimeout(() => {
            this.saveTimer = undefined;
            void this.save();
        }, 200);
    }

    private async save() {
        if (
            this.stopped ||
            this.readOnly ||
            this.pending ||
            this.revision < 0 ||
            this.connection !== 'online' ||
            !this.dirty
        ) {
            return;
        }

        const request: PendingRequest = {
            clientId: this.clientId,
            requestId: crypto.randomUUID(),
            base: this.confirmed,
            next: this.draft
        };

        this.pending = request;
        this.notify();

        try {
            const token = getToken();

            if (!token) {
                this.deny();
                return;
            }

            const response = await fetch(
                `${API_BASE.replace(/\/$/, '')}/presentations/${encodeURIComponent(this.id)}/sync`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(request),
                    signal: AbortSignal.timeout(15000)
                }
            );

            if (this.stopped) return;

            if (
                response.status === 401 ||
                response.status === 403 ||
                response.status === 404
            ) {
                this.deny();
                return;
            }

            const snapshot = await response.json();

            if (response.status === 409) {
                const parsed = PresentationSchema.safeParse(
                    snapshot.presentation
                );

                if (!parsed.success) {
                    throw new Error('Invalid conflict response');
                }

                if (snapshot.revision >= this.revision) {
                    this.confirmed = parsed.data;
                    this.revision = snapshot.revision;
                }

                this.conflictBase ??= request.base;
                this.connection = 'conflict';
                return;
            }

            if (!response.ok) {
                throw new Error('Failed to save presentation');
            }

            this.receive(snapshot);
        } catch {
            if (!this.stopped && !this.conflictBase) {
                this.connection = 'offline';
                this.socket?.close();
            }
        } finally {
            this.pending = null;
            this.notify();
            this.scheduleSave();
        }
    }

    resolveConflict(keepMine: boolean) {
        if (!this.conflictBase) return;

        const presentation = keepMine
            ? mergePresentation(
                this.conflictBase,
                this.draft,
                this.confirmed,
                true
            ) as Presentation
            : this.confirmed;

        this.conflictBase = null;

        this.connection =
            this.socket?.readyState === WebSocket.OPEN
                ? 'online'
                : 'offline';

        this.apply(presentation);
        this.notify();
        this.scheduleSave();
    }

    async flush() {
        const deadline = Date.now() + 20000;

        while (
            !this.stopped &&
            (this.dirty || this.pending || this.revision < 0)
        ) {
            if (
                this.connection === 'conflict' ||
                this.connection === 'denied'
            ) {
                throw new Error('Resolve the sync conflict first');
            }

            if (Date.now() > deadline) {
                throw new Error('Saving timed out');
            }

            if (this.saveTimer !== undefined) {
                window.clearTimeout(this.saveTimer);
                this.saveTimer = undefined;
            }

            void this.save();

            await new Promise<void>(resolve => {
                window.setTimeout(resolve, 50);
            });
        }
    }

    stop() {
        this.unsubscribe();

        if (active === this) {
            active = null;
        }

        if (this.dirty && this.connection === 'online') {
            void this.flush().finally(() => this.dispose());
        } else {
            this.dispose();
        }
    }

    private dispose() {
        this.stopped = true;
        this.unsubscribe();

        window.clearTimeout(this.saveTimer);
        window.clearTimeout(this.reconnectTimer);

        window.removeEventListener(
            'beforeunload',
            this.handleBeforeUnload
        );

        this.socket?.close();
    }
}

export function startRealtime(
    id: string,
    readOnly: boolean,
    onDenied: () => void,
    onViewOnly: () => void
) {
    const presentation =
        store.getState().presentation.presentation;

    if (!presentation || presentation.id !== id) {
        throw new Error('Presentation is not loaded');
    }

    const client = new RealtimeClient(
        id,
        presentation,
        readOnly,
        onDenied,
        onViewOnly
    );

    active = client;
    client.start();

    return () => client.stop();
}

export async function flushRealtime() {
    if (!active) {
        throw new Error('Realtime connection is not initialized');
    }

    await active.flush();
}

export function resolveRealtimeConflict(keepMine: boolean) {
    active?.resolveConflict(keepMine);
}