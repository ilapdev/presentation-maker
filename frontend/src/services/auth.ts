const API_BASE = 'http://localhost:3000/api';

interface AuthResponse {
    token: string;
    user: {
        id: string;
        email: string;
    };
}

async function loginWithGoogleCode(
    code: string
): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE}/auth/google/code`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ code })
    });

    if (!response.ok) {
        const data = await response.json();

        throw new Error(data.error ?? 'Google sign-in failed');
    }

    const data: AuthResponse = await response.json();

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

    if (!res.ok)
        throw new Error('Registration failed');

    return res.json();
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

    if (!res.ok)
        throw new Error('Login failed');

    const data: AuthResponse = await res.json();

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    return data;
}

function logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

function getToken(): string | null {
    return localStorage.getItem('token');
}

function getUser(): AuthResponse['user'] | null {
    const user = localStorage.getItem('user');

    if (!user) return null;

    try {
        return JSON.parse(user);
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