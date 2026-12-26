import { useCallback, useState } from 'react';
import styles from './Toast.module.css';
import Button from '../Button/Button';
import { useTimeout } from './hooks/useTimeout';

export type ToastType = 'success' | 'error' | 'info';

const DURATIONS: Record<ToastType, number> = {
    success: 2000,
    info: 2000,
    error: 4000
};

const ROLES: Record<ToastType, 'alert' | 'status'> = {
    error: 'alert',
    success: 'status',
    info: 'status'
};

interface ToastProps {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info';
    onClose: (id: number) => void;
}

function Toast({ id, message, type, onClose }: ToastProps) {
    const [paused, setPaused] = useState(false);

    const duration = DURATIONS[type];

    useTimeout(
        useCallback(() => onClose(id), [onClose, id]),
        paused ? null : duration
    );

    return (
        <div
            className={`${styles.toast} ${styles[type as keyof typeof styles]}`}
            style={{ animationDuration: `${duration}ms`, animationPlayState: paused ? 'paused' : 'running' }}
            role={ROLES[type]}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <span className={styles.indicator} />

            <span className={styles.message}>
                {message}
            </span>

            <Button
                className={styles.close}
                onClick={() => onClose(id)}
                aria-label="Close notification"
            />
        </div>
    );
}

export default Toast;
