import Toast from '../Toast/Toast';

import {
    useAppDispatch,
    useAppSelector
} from '../../store/hooks';

import { clearToast } from '../../store/slices/uiSlice';

function ToastContainer() {
    const dispatch = useAppDispatch();

    const toast = useAppSelector(state => state.ui.toast);

    function handleClose(id: number) {
        dispatch(clearToast(id));
    }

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