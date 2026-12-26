import { useEffect } from 'react';
import type { RefObject } from 'react';
import Button from '../Button/Button';
import closeIcon from '../../assets/images/Close.svg';
import styles from './ProfileModal.module.css';

type ProfileModalProps = {
    modalRef: RefObject<HTMLDivElement | null>;
    userName: string;
    email?: string;
    initial: string;
    onClose: () => void;
};

function ProfileModal({
    modalRef,
    userName,
    email,
    initial,
    onClose
}: ProfileModalProps) {
    useEffect(() => {
        modalRef.current
            ?.querySelector<HTMLElement>('button')
            ?.focus();
    }, []);

    return (
        <div className={styles.overlay}>
            <div
                ref={modalRef}
                className={styles.modal}
                role="dialog"
                aria-modal="true"
                aria-label="My profile"
            >
                <div className={styles.header}>
                    <span>My profile</span>

                    <Button
                        className={styles.close}
                        title="Close profile"
                        onClick={onClose}
                    >
                        <img src={closeIcon} alt="" />
                    </Button>
                </div>

                <div className={styles.content}>
                    <div className={styles.identity}>
                        <span className={styles.avatar}>
                            {initial}
                        </span>

                        <div className={styles.info}>
                            <span className={styles.name}>
                                {userName}
                            </span>

                            <span className={styles.caption}>
                                Personal account
                            </span>
                        </div>
                    </div>

                    <div className={styles.field}>
                        <span className={styles.label}>
                            Username
                        </span>

                        <span className={styles.value}>
                            {userName}
                        </span>
                    </div>

                    <div className={styles.field}>
                        <span className={styles.label}>
                            Email
                        </span>

                        <span className={styles.value}>
                            {email ?? 'Unknown'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProfileModal;
