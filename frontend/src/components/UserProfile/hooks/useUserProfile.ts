import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser, logout } from '../../../services/auth';
import { useAppDispatch } from '../../../store/hooks';
import { setToast } from '../../../store/slices/uiSlice';

function useUserProfile() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const [isOpen, setIsOpen] = useState(false);

    const user = getUser();

    const initial = user?.email.charAt(0).toUpperCase() ?? '?';

    const toggleProfile = () => {
        setIsOpen(previous => !previous);
    };

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    function closeProfile() {
        setIsOpen(false);
    }

    return {
        user,
        initial,
        isOpen,
        toggleProfile,
        handleLogout,
        closeProfile
    };
}

export default useUserProfile;
