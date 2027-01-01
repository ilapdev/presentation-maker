import { getToken } from './auth';

export type ProfileData = {
    id: string;
    userName: string;
    email: string;
    createdAt: string | null;
    loginMethod: 'google' | 'password';
    canChangePassword: boolean;
};

export type ReceivedComment = {
    id: string;
    text: string;
    authorEmail: string;
    presentationName: string;
    createdAt: string | null;
    isReply: boolean;
};

export type CommentsPage = {
    comments: ReceivedComment[];
    nextOffset: number | null;
};

const apiBase = (
    import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'
).replace(/\/$/, '');

async function sendRequest(
    path: string,
    options: RequestInit = {}
): Promise<Response> {
    const token = getToken();

    if (!token) {
        throw new Error('Сеанс завершён. Войдите заново.');
    }

    const response = await fetch(
        `${apiBase}/profile${path}`,
        {
            ...options,
            cache: 'no-store',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }
    );

    if (!response.ok) {
        if (response.status === 429) {
            throw new Error(
                'Слишком много попыток. Попробуйте позже.'
            );
        }

        const data = await response.json().catch(() => ({})) as {
            error?: string;
        };

        throw new Error(
            data.error ?? 'Не удалось выполнить запрос.'
        );
    }

    return response;
}

export async function getProfile(
    signal: AbortSignal
): Promise<ProfileData> {
    const response = await sendRequest('/', { signal });

    return response.json();
}

export async function getReceivedComments(
    offset: number,
    signal: AbortSignal
): Promise<CommentsPage> {
    const response = await sendRequest(
        `/comments?offset=${offset}`,
        { signal }
    );

    return response.json();
}

export async function changePassword(
    currentPassword: string,
    newPassword: string
): Promise<void> {
    await sendRequest('/password', {
        method: 'PATCH',
        body: JSON.stringify({
            currentPassword,
            newPassword
        })
    });
}