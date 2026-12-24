import { useEffect, useRef, useState } from 'react';
import styles from './UserProfile.module.css';
import Button from '../Button/Button';
import useUserProfile from './hooks/useUserProfile';
import chevronIcon from '../../assets/images/Play_down.svg';

function UserProfile() {
    const {
        user,
        initial,
        isOpen,
        toggleProfile,
        handleLogout
    } = useUserProfile();

    const profileRef = useRef<HTMLDivElement>(null);

    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const userName = user?.email.split('@')[0] ?? 'Unknown';

    useEffect(() => {
        if (!isOpen) return;

        function handleOutsideClick(event: MouseEvent) {
            if (
                event.target instanceof Node &&
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                toggleProfile();
            }
        }

        document.addEventListener('mousedown', handleOutsideClick);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [isOpen, toggleProfile]);

    useEffect(() => {
        if (!isOpen && !isProfileOpen) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Escape') return;

            if (isProfileOpen) {
                setIsProfileOpen(false);
            } else {
                toggleProfile();
            }
        }

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, isProfileOpen, toggleProfile]);

    function handleOpenProfile() {
        toggleProfile();
        setIsProfileOpen(true);
    }

    function handleCloseProfile() {
        setIsProfileOpen(false);
    }

    function handleProfileLogout() {
        setIsProfileOpen(false);
        handleLogout();
    }

    return (
        <div
            ref={profileRef}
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
                            title={user?.email}
                        >
                            {userName} (You)
                        </span>
                    </div>

                    <Button
                        className={styles.profileLink}
                        text="Profile"
                        onClick={handleOpenProfile}
                    />

                    <Button
                        className={styles.logoutButton}
                        text="Log out"
                        onClick={handleLogout}
                    />
                </div>
            )}

            {isProfileOpen && (
                <div
                    className={styles.overlay}
                    onClick={event => {
                        event.stopPropagation();

                        if (event.target === event.currentTarget) {
                            handleCloseProfile();
                        }
                    }}
                >
                    <div className={styles.profileWindow}>
                        <div className={styles.dialogHeader}>
                            <strong>Account profile</strong>

                            <Button
                                className={styles.closeWindow}
                                title="Close"
                                onClick={handleCloseProfile}
                            />
                        </div>

                        <div className={styles.details}>
                            <span className={styles.largeAvatar}>
                                {initial}
                            </span>

                            <h2>{userName}</h2>

                            <p>{user?.email}</p>
                        </div>

                        <div className={styles.dialogFooter}>
                            <Button
                                className={styles.signOut}
                                text="Log out"
                                onClick={handleProfileLogout}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserProfile;