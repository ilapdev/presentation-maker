import { PresentationSchema } from '../schemas/presentation';
import type { Presentation } from '../types/presentation';
import { getToken } from './auth';
import type { Slide } from '../types/slide';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

interface PresentationListItem {
    id: string;
    name: string;
    thumbnail: string | null;
    created_at: string;
    updated_at: string;
    firstSlide: Slide | null;
    slideCount: number;
}

function getHeaders(hasBody = false) {
    const token = getToken();

    if (!token) {
        throw new Error('User is not authenticated');
    }

    const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`
    };

    if (hasBody) {
        headers['Content-Type'] = 'application/json';
    }

    return headers;
}

async function getPresentations(): Promise<PresentationListItem[]> {
    const res = await fetch(`${API_BASE}/presentations`, {
        headers: getHeaders()
    });

    if (!res.ok) {
        throw new Error('Failed to load presentations');
    }

    return res.json();
}

async function getPresentation(id: string): Promise<Presentation> {
    const res = await fetch(`${API_BASE}/presentations/${id}`, {
        headers: getHeaders()
    });

    if (!res.ok) {
        throw new Error('Failed to load presentation');
    }

    const record = await res.json();

    const result = PresentationSchema.safeParse({
        ...JSON.parse(record.data),
        id: record.id,
        name: record.name
    });

    if (!result.success) {
        throw new Error(result.error.message);
    }

    return result.data;
}

async function createPresentation(presentation: Presentation): Promise<Presentation> {
    const result = PresentationSchema.safeParse(presentation);

    if (!result.success) {
        throw new Error(result.error.message);
    }

    const response = await fetch(`${API_BASE}/presentations`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify({
            name: result.data.name,
            data: JSON.stringify(result.data)
        })
    });

    if (!response.ok) {
        throw new Error('Failed to create presentation');
    }

    const record = await response.json();

    return {
        ...result.data,
        id: record.id
    };
}

let writeQueue = Promise.resolve();

function savePresentation(presentation: Presentation): Promise<void> {
    const headers = getHeaders(true);
    const write = writeQueue.then(() => putPresentation(presentation, headers));
    writeQueue = write.catch(() => undefined);
    return write;
}

async function putPresentation(presentation: Presentation, headers: HeadersInit): Promise<void> {
    const result = PresentationSchema.safeParse(presentation);

    if (!result.success) {
        throw new Error(result.error.message);
    }

    const response = await fetch(`${API_BASE}/presentations/${presentation.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
            name: result.data.name,
            data: JSON.stringify(result.data)
        })
    });

    if (!response.ok) {
        throw new Error('Failed to save presentation');
    }
}

async function deletePresentation(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/presentations/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to delete presentation');
    }
}

export {
    getPresentations,
    getPresentation,
    createPresentation,
    savePresentation,
    deletePresentation
};

export type { PresentationListItem };
