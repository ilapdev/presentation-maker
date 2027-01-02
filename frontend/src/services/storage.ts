import { getToken } from './auth';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

async function uploadSlideImage(file: File): Promise<string> {
    const token = getToken();

    if (!token) {
        throw new Error('Unauthorized');
    }

    const formData = new FormData();

    formData.append('file', file);

    const response = await fetch(
        `${API_BASE}/presentations/upload`,
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        }
    );

    if (!response.ok) {
        throw new Error('Upload failed');
    }

    const data = await response.json();
    const apiUrl = new URL(API_BASE, window.location.origin);
    const imageUrl = new URL(data.url, apiUrl);

    return imageUrl.pathname + imageUrl.search + imageUrl.hash;
}

export { uploadSlideImage };