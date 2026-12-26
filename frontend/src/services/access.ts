import { getToken } from './auth';

export type Role = 'viewer' | 'editor';

export type Access = {
    role: Role | 'owner';
    members: {
        email: string;
        role: Role;
    }[];
};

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

export async function accessRequest(
    id: string,
    change?: { email: string; role: Role | 'remove' }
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
            throw new Error(await readError(response, 'Access update failed'));
        }
    }

    const response = await fetch(url, { headers });
    if (!response.ok) {
        throw new Error(await readError(response, 'Cannot load permissions'));
    }

    return response.json();
}
