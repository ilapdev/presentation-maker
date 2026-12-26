import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser, logout } from '../../../services/auth';

export function useUser() {
    const navigate = useNavigate();
    const user = getUser();
    const email = user?.email ?? '';
    const userName = email
        ? email.split('@')[0] ?? 'Unknown'
        : 'Unknown';
    const initial = email.charAt(0).toUpperCase() || '?';

    const handleLogout = useCallback(() => {
        logout();
        navigate('/login', { replace: true });
    }, [navigate]);

    return { email, userName, initial, handleLogout };
}
