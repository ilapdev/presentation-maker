import { getToken } from './auth';

export type Role = 'viewer' | 'editor';

export type Access = {
    role: Role | 'owner';
    members: {
        email: string;
        role: Role;
    }[];
    publicAccess: boolean;
};


export type AccessChange =
    | { email: string; role: Role | 'remove' }
    | { publicAccess: boolean };

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

function buildAccessUrl(id: string) {
    return `${API_BASE}/presentations/${encodeURIComponent(id)}/access`;
}

async function readError(response: Response, fallback: string) {
    try {
        const data = await response.json();
        return typeof data?.error === 'string' ? data.error : fallback;
    } catch {
        return fallback;
    }
}

async function accessError(response: Response, fallback: string) {
    const message = await readError(response, fallback);
    return Object.assign(new Error(message), { status: response.status });
}

export async function accessRequest(
    id: string,
    change?: AccessChange
): Promise<Access> {
    const token = getToken();
    if (!token) throw new Error('Sign in first');

    const url = buildAccessUrl(id);
    const headers = { Authorization: `Bearer ${token}` };

    if (change) {
        const response = await fetch(url, {
            method: 'PUT',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify(change)
        });

        if (!response.ok) {
            throw await accessError(response, 'Access update failed');
        }
    }

    const response = await fetch(url, { headers });
    if (!response.ok) {
        throw await accessError(response, 'Cannot load permissions');
    }

    return response.json();
}
