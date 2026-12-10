import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser, logout } from '../services/auth';

function useUserProfile() {
    const navigate = useNavigate();

    const [isOpen, setIsOpen] = useState(false);

    const user = getUser();

    const initial = user?.email.charAt(0).toUpperCase() ?? '?';

    const toggleProfile = () => {
        setIsOpen((previous) => !previous);
    };

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    return {
        user,
        initial,
        isOpen,
        toggleProfile,
        handleLogout
    };
}

export default useUserProfile;