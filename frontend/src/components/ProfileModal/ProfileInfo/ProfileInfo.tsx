import Button from '../../Button/Button';
import PasswordForm from '../PasswordForm/PasswordForm';
import type { ProfileState } from '../../UserProfile/hooks/useProfile';
import styles from '../ProfileModal.module.css';

type ProfileInfoProps = {
    data: ProfileState;
    userName: string;
    email: string | undefined;
    initial: string;
};

function ProfileInfo({
    data,
    userName,
    email,
    initial
}: ProfileInfoProps) {
    const profile = data.profile;

    let registrationDate = '—';

    if (profile?.createdAt) {
        const date = new Date(profile.createdAt);

        if (!Number.isNaN(date.getTime())) {
            registrationDate = date.toLocaleDateString('ru-RU');
        }
    }

    return (
        <>
            <div className={styles.identity}>
                <span className={styles.avatar}>{initial}</span>

                <div className={styles.info}>
                    <span className={styles.name}>
                        {profile?.userName ?? userName}
                    </span>

                    <span className={styles.email}>
                        {profile?.email ?? email ?? '—'}
                    </span>
                </div>
            </div>

            {data.isLoading && (
                <p className={styles.status} role="status">
                    Загружаем профиль…
                </p>
            )}

            {!data.isLoading && data.error && (
                <div className={styles.feedback}>
                    <p className={styles.error} role="alert">
                        {data.error}
                    </p>

                    <Button
                        className={styles.secondaryButton}
                        onClick={data.reloadProfile}
                        text="Повторить"
                    />
                </div>
            )}

            {!data.isLoading && !data.error && profile && (
                <>
                    <div className={styles.fields}>
                        <div className={styles.field}>
                            <span className={styles.label}>
                                Дата регистрации
                            </span>

                            <span className={styles.value}>
                                {registrationDate}
                            </span>
                        </div>

                        <div className={styles.field}>
                            <span className={styles.label}>
                                Способ входа
                            </span>

                            <span className={styles.value}>
                                {profile.loginMethod === 'google'
                                    ? 'Google'
                                    : 'Email и пароль'}
                            </span>
                        </div>
                    </div>

                    {profile.canChangePassword ? (
                        <PasswordForm data={data} />
                    ) : (
                        <p className={styles.notice}>
                            Вы входите через Google. Пароль меняется
                            в настройках Google-аккаунта.
                        </p>
                    )}
                </>
            )}
        </>
    );
}

export default ProfileInfo;