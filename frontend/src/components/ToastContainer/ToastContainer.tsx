import { useCallback } from 'react';
import Toast from '../Toast/Toast';
import {
    useAppDispatch,
    useAppSelector
} from '../../store/hooks';
import { clearToast } from '../../store/slices/uiSlice';

function ToastContainer() {
    const dispatch = useAppDispatch();

    const toast = useAppSelector(state => state.ui.toast);

    const handleClose = useCallback(() => {
        dispatch(clearToast());
    }, [dispatch]);

    if (!toast) return null;

    return (
        <Toast
            key={toast.id}
            id={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={handleClose}
        />
    );
}

export default ToastContainer;
