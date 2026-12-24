import { getToken } from './auth';

export type Role = 'viewer' | 'editor';

export type Access = {
    role: Role | 'owner';
    members: 
        { 
            email: string;
            role: Role 
        }[];
};

export async function accessRequest(
    id: string,
    change?: { email: string; role: Role | 'remove' }
): Promise<Access> {
    const token = getToken();
    if (!token) throw new Error('Sign in first');
    const url = 'http://localhost:3000/api/presentations/' + encodeURIComponent(id) + '/access';
    const headers = { Authorization: 'Bearer ' + token };

    if (change) {
        const response = await fetch(url, {
            method: 'PUT',
            headers: { 
                ...headers,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(change)
        });
        if (!response.ok)
            throw new Error((await response.json()).error || 'Access update failed');
    }

    const response = await fetch(url, { headers });
    if (!response.ok)
        throw new Error('Cannot load permissions');
    return response.json();
}
