import { useEffect } from 'react';
import styles from './Toast.module.css';
import Button from '../Button/Button';

type ToastProps = {
    message: string;
    type: 'success' | 'error' | 'info';
    onClose: () => void;
};

function Toast({
    message,
    type,
    onClose
}: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div
            className={`${styles.toast} ${styles[type]}`}
            role={type === 'error' ? 'alert' : 'status'}
        >
            <span className={styles.indicator} />

            <span className={styles.message}>
                {message}
            </span>

            <Button
                className={styles.close}
                text="×"
                onClick={onClose}
                title="Close notification"
            />
        </div>
    );
}

export default Toast;