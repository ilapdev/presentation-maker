import { useState } from 'react';

import Button from '../Button/Button';
import { useTimeout } from './hooks/useTimeout';

import closeIcon from '../../assets/images/Close.svg';
import styles from './Toast.module.css';

export type ToastType = 'success' | 'error' | 'info';

const toastDurations: Record<ToastType, number | null> = {
    success: 3000,
    info: 5000,
    error: null
};

const toastRoles: Record<ToastType, 'alert' | 'status'> = {
    success: 'status',
    info: 'status',
    error: 'alert'
};

const toastSymbols: Record<ToastType, string> = {
    success: '✓',
    info: 'i',
    error: '!'
};

type ToastProps = {
    id: number;
    message: string;
    type: ToastType;
    onClose: (id: number) => void;
};

function Toast({
    id,
    message,
    type,
    onClose
}: ToastProps) {
    const [isHovered, setIsHovered] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const isPaused = isHovered || isFocused;

    function handleClose() {
        onClose(id);
    }

    useTimeout(
        handleClose,
        toastDurations[type],
        isPaused
    );

    return (
        <div
            className={`${styles.toast} ${styles[type] ?? ''}`}
            role={toastRoles[type]}
            aria-atomic="true"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocus={() => setIsFocused(true)}
            onBlur={event => {
                if (
                    !event.currentTarget.contains(
                        event.relatedTarget
                    )
                ) {
                    setIsFocused(false);
                }
            }}
            onKeyDown={event => {
                if (event.key === 'Escape') {
                    event.stopPropagation();
                    handleClose();
                }
            }}
        >
            <span
                className={styles.statusIcon}
                aria-hidden="true"
            >
                {toastSymbols[type]}
            </span>

            <span className={styles.message}>
                {message}
            </span>

            <Button
                className={styles.closeButton}
                title="Закрыть уведомление"
                aria-label="Закрыть уведомление"
                onClick={handleClose}
            >
                <img
                    src={closeIcon}
                    alt=""
                    draggable={false}
                />
            </Button>
        </div>
    );
}

export default Toast;