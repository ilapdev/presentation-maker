import { useEffect, useRef } from 'react';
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
    const closeRef = useRef(onClose);
    const duration = type === 'error' ? 4000 : 2000;

    useEffect(() => {
        closeRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        const timer = setTimeout(() => closeRef.current(), duration);

        return () => clearTimeout(timer);
    }, [message, type, duration]);

    return (
        <div
            key={type + message}
            style={{ animationDuration: duration + 'ms' }}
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