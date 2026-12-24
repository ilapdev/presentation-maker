import { useEffect, useState } from 'react';
import styles from './UserProfile.module.css';
import Button from '../Button/Button';
import useUserProfile from './hooks/useUserProfile';
import chevronIcon from '../../assets/images/Play_down.svg';
import logoutIcon from '../../assets/images/Mouse.svg';
import closeIcon from '../../assets/images/Close.svg';

function UserProfile() {
    const {
        user,
        initial,
        isOpen,
        toggleProfile,
        handleLogout
    } = useUserProfile();

    const [showProfile, setShowProfile] = useState(false);
    const userName = user?.email.split('@')[0] ?? 'Unknown';

    useEffect(() => {
        if (!showProfile) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setShowProfile(false);
            }
        }

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [showProfile]);

    function openProfile() {
        toggleProfile();
        setShowProfile(true);
    }

    return (
        <div className={styles.container}>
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
                            title={user?.email}
                        >
                            {userName} (You)
                        </span>
                    </div>

                    <div className={styles.actions}>
                        <Button
                            className={styles.profileLink}
                            onClick={openProfile}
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
                <div
                    className={styles.profileOverlay}
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            setShowProfile(false);
                        }
                    }}
                >
                    <div
                        className={styles.profileModal}
                        role="dialog"
                        aria-modal="true"
                        aria-label="My profile"
                    >
                        <div className={styles.profileHeader}>
                            <span>My profile</span>

                            <Button
                                className={styles.profileClose}
                                onClick={() => setShowProfile(false)}
                                title="Close"
                            >
                                <img src={closeIcon} alt="" />
                            </Button>
                        </div>

                        <div className={styles.profileContent}>
                            <span className={styles.profileAvatar}>
                                {initial}
                            </span>

                            <span className={styles.profileName}>
                                {userName}
                            </span>

                            <span className={styles.profileEmail}>
                                {user?.email}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserProfile;