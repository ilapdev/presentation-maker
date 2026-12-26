import { useRef, useState } from 'react';
import styles from './UserProfile.module.css';
import Button from '../Button/Button';
import useUserProfile from './hooks/useUserProfile';
import { useDismiss } from './hooks/useDismiss';
import ProfileModal from '../ProfileModal/ProfileModal';
import chevronIcon from '../../assets/images/Play_down.svg';
import logoutIcon from '../../assets/images/Mouse.svg';

function UserProfile() {
    const {
        user,
        initial,
        isOpen,
        toggleProfile,
        handleLogout
    } = useUserProfile();

    const [showProfile, setShowProfile] = useState(false);

    const rootRef = useRef<HTMLDivElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    useDismiss({
        ref: rootRef,
        active: isOpen,
        onDismiss: toggleProfile
    });

    useDismiss({
        ref: modalRef,
        active: showProfile,
        onDismiss: () => setShowProfile(false)
    });

    const email = user?.email;
    const userName = email
        ? email.split('@')[0] ?? 'Unknown'
        : 'Unknown';

    function closeMenu() {
        if (isOpen) {
            toggleProfile();
        }
    }

    return (
        <div
            ref={rootRef}
            className={styles.container}
        >
            <Button
                className={styles.profileButton}
                onClick={toggleProfile}
                title="Account"
            >
                <span className={styles.avatar}>
                    {initial}
                </span>

                <span className={styles.arrow}>
                    <img src={chevronIcon} alt="" />
                </span>
            </Button>

            {isOpen && (
                <div className={styles.menu}>
                    <div className={styles.account}>
                        <span className={styles.avatar}>
                            {initial}
                        </span>

                        <span
                            className={styles.userName}
                            title={email}
                        >
                            {userName} (You)
                        </span>
                    </div>

                    <div className={styles.actions}>
                        <Button
                            className={styles.profileLink}
                            onClick={() => {
                                closeMenu();
                                setShowProfile(true);
                            }}
                        >
                            My profile
                        </Button>

                        <Button
                            className={styles.logoutButton}
                            onClick={handleLogout}
                            title="Log out"
                        >
                            <img src={logoutIcon} alt="" />
                        </Button>
                    </div>
                </div>
            )}

            {showProfile && (
                <ProfileModal
                    modalRef={modalRef}
                    userName={userName}
                    email={email}
                    initial={initial}
                    onClose={() => setShowProfile(false)}
                />
            )}
        </div>
    );
}

export default UserProfile;
