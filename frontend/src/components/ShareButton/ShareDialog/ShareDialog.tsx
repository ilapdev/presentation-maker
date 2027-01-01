import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

import Button from '../../Button/Button';
import closeIcon from '../../../assets/images/Close.svg';

import styles from '../ShareButton.module.css';

type ShareDialogProps = {
    title: string;
    children: ReactNode;
    actions?: ReactNode;
    isQr?: boolean;
    isActive?: boolean;
    onClose: () => void;
};

function ShareDialog({
    title,
    children,
    actions,
    isQr = false,
    isActive = true,
    onClose
}: ShareDialogProps) {
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isActive) {
            dialogRef.current?.focus();
        }
    }, [isActive]);

    return (
        <div
            className={isQr ? styles.qrOverlay : styles.overlay}
            inert={!isActive}
            onClick={event => {
                event.stopPropagation();

                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
            onKeyDown={event => {
                event.stopPropagation();

                if (event.key === 'Escape') {
                    onClose();
                }
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-label={title}
                tabIndex={-1}
                className={`${styles.dialog} ${
                    isQr ? styles.qrDialog : ''
                }`}
            >
                <div className={styles.header}>
                    <strong>{title}</strong>

                    {actions}

                    <Button
                        className={styles.close}
                        aria-label="Close dialog"
                        onClick={onClose}
                    >
                        <img
                            src={closeIcon}
                            alt=""
                            className={styles.icon}
                        />
                    </Button>
                </div>

                <div className={isQr ? styles.qrBody : styles.body}>
                    {children}
                </div>
            </div>
        </div>
    );
}

export default ShareDialog;