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

        dispatch(
            setToast({
                message: 'Successfully signed out',
                type: 'success'
            })
        );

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
