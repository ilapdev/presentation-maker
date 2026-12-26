import { getToken } from './auth';
import type { SlideComment } from '../types/comment';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const API_BASE = `${API_URL}/comments`;


interface CreateCommentData {
    presentationId: string;
    slideId: string;
    text: string;
    x: number;
    y: number;
    parentId?: string;
}

type CommentMove = {
    id: string;
    x: number;
    y: number;
};

function getHeaders(hasBody = false): HeadersInit {
    const token = getToken();

    if (!token) {
        throw new Error('Unauthorized');
    }

    const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`
    };

    if (hasBody) {
        headers['Content-Type'] = 'application/json';
    }

    return headers;
}

async function getComments(
    presentationId: string
): Promise<SlideComment[]> {
    const response = await fetch(
        `${API_BASE}/${presentationId}`,
        {
            method: 'GET',
            headers: getHeaders()
        }
    );

    if (!response.ok) {
        throw new Error('Failed to load comments');
    }

    return await response.json();
}

async function createComment(
    data: CreateCommentData
): Promise<SlideComment> {
    const response = await fetch(API_BASE, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error('Failed to create comment');
    }

    return await response.json();
}

async function resolveComment(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, {
        method: 'PATCH',
        headers: getHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to resolve comment');
    }
}

async function deleteComment(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to delete comment');
    }
}

async function moveComment(
    data: CommentMove
): Promise<CommentMove> {
    const response = await fetch(
        `${API_BASE}/${data.id}/position`,
        {
            method: 'PATCH',
            headers: getHeaders(true),
            body: JSON.stringify({
                x: data.x,
                y: data.y
            })
        }
    );

    if (!response.ok) {
        throw new Error('Failed to move comment');
    }

    return data;
}

export {
    getComments,
    createComment,
    resolveComment,
    deleteComment,
    moveComment
};

export type {
    CreateCommentData,
    CommentMove
};
