import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import Button from '../Button/Button';
import ProfileInfo from './ProfileInfo/ProfileInfo';
import ProfileComments from './ProfileComments/ProfileComments';
import { useProfile } from '../UserProfile/hooks/useProfile';
import closeIcon from '../../assets/images/Close.svg';
import styles from './ProfileModal.module.css';

type ProfileModalProps = {
    modalRef: RefObject<HTMLDivElement | null>;
    userName: string;
    email?: string;
    initial: string;
    onClose: () => void;
};

type ProfileTab = 'profile' | 'comments';

const tabs: { value: ProfileTab; label: string }[] = [
    { value: 'profile', label: 'Профиль' },
    { value: 'comments', label: 'Комментарии' }
];

function ProfileModal({
    modalRef,
    userName,
    email,
    initial,
    onClose
}: ProfileModalProps) {
    const [activeTab, setActiveTab] = useState<ProfileTab>('profile');
    const data = useProfile(activeTab);

    useEffect(() => {
        modalRef.current
            ?.querySelector<HTMLButtonElement>('button')
            ?.focus({ preventScroll: true });
    }, [modalRef]);

    return (
        <div className={styles.overlay}>
            <div
                ref={modalRef}
                className={styles.modal}
                role="dialog"
                aria-modal="true"
                aria-label="Мой профиль"
            >
                <div className={styles.header}>
                    <span>Мой профиль</span>

                    <Button
                        className={styles.close}
                        title="Закрыть профиль"
                        aria-label="Закрыть профиль"
                        onClick={onClose}
                    >
                        <img src={closeIcon} alt="" />
                    </Button>
                </div>

                <div
                    className={styles.tabs}
                    role="group"
                    aria-label="Разделы профиля"
                >
                    {tabs.map(tab => (
                        <Button
                            key={tab.value}
                            className={`${styles.tabButton} ${
                                activeTab === tab.value
                                    ? styles.activeTab
                                    : ''
                            }`}
                            aria-pressed={activeTab === tab.value}
                            onClick={() => setActiveTab(tab.value)}
                            text={tab.label}
                        />
                    ))}
                </div>

                <div className={styles.content}>
                    {activeTab === 'profile' ? (
                        <ProfileInfo
                            data={data}
                            userName={userName}
                            email={email}
                            initial={initial}
                        />
                    ) : (
                        <ProfileComments data={data} />
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProfileModal;