import styles from './UserProfile.module.css';
import Button from '../Button/Button';
import useUserProfile from '../../hooks/useUserProfile';
import chevronIcon from '../../assets/images/Play_down.svg';
function UserProfile() {
    const {
        user,
        initial,
        isOpen,
        toggleProfile,
        handleLogout
    } = useUserProfile();

    const userName = user?.email.split('@')[0] ?? 'Unknown';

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
                            className={styles.spotlight}
                            text="Spotlight me"
                            disabled
                        />
                    </div>

                    <Button
                        className={styles.logoutButton}
                        text="Log out"
                        onClick={handleLogout}
                    />
                </div>
            )}
        </div>
    );
}

export default UserProfile;