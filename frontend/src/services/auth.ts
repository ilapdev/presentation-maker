const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

interface AuthResponse {
    token: string;
    user: {
        id: string;
        email: string;
    };
}

async function handleResponse<T>(res: Response): Promise<T> {
    if (res.ok) {
        return await res.json() as T;
    }

    let message = 'Request failed';

    try {
        const data = await res.json() as { error?: string };

        message = data.error ?? message;
    } catch {

    }

    throw new Error(message);
}

async function saveAuth(data: AuthResponse): Promise<AuthResponse> {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    return data;
}

async function register(
    email: string,
    password: string
): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    });

    const data = await handleResponse<AuthResponse>(res);

    return saveAuth(data);
}

async function login(
    email: string,
    password: string
): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    });

    const data = await handleResponse<AuthResponse>(res);

    return saveAuth(data);
}

async function loginWithGoogleCode(
    code: string
): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/google/code`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ code })
    });

    const data = await handleResponse<AuthResponse>(res);

    return saveAuth(data);
}

function logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

function isTokenExpired(token: string): boolean {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]!)) as { exp?: number };

        return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now();
    } catch {
        return true;
    }
}

function getToken(): string | null {
    const token = localStorage.getItem('token');

    if (!token || isTokenExpired(token)) {
        logout();
        return null;
    }

    return token;
}

function getUser(): AuthResponse['user'] | null {
    const user = localStorage.getItem('user');

    if (!user) return null;

    try {
        const parsed = JSON.parse(user) as Partial<AuthResponse['user']>;

        if (typeof parsed?.id === 'string' && typeof parsed?.email === 'string') {
            return { id: parsed.id, email: parsed.email };
        }

        return null;
    } catch {
        return null;
    }
}

export {
    register,
    login,
    logout,
    getToken,
    getUser,
    loginWithGoogleCode
};
