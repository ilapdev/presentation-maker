import { getToken } from './auth';
import { PresentationSchema } from '../schemas/presentation';

import type { Presentation } from '../types/presentation';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

export async function loadPresentationView(
    id: string,
    signal: AbortSignal
): Promise<Presentation> {
    const token = getToken();
    const headers: Record<string, string> = {};

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE}/presentations/${encodeURIComponent(id)}/view`,
        {
            headers,
            signal,
            cache: 'no-store'
        }
    );

    if (!response.ok) {
        throw Object.assign(
            new Error(
                response.status === 403
                    ? 'Владелец не предоставил этому аккаунту доступ.'
                    : 'Не удалось открыть презентацию.'
            ),
            { status: response.status }
        );
    }

    const record = await response.json();

    return PresentationSchema.parse({
        ...JSON.parse(record.data),
        id: record.id,
        name: record.name
    });
}