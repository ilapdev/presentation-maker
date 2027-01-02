import Button from '../../Button/Button';
import TextInput from '../../TextInput/TextInput';
import type { ProfileState } from '../../UserProfile/hooks/useProfile';
import styles from '../ProfileModal.module.css';

type PasswordFormProps = {
    data: ProfileState;
};

function PasswordForm({ data }: PasswordFormProps) {
    const fields = [
        {
            name: 'current',
            label: 'Текущий пароль',
            autoComplete: 'current-password',
            value: data.currentPassword,
            onChange: data.setCurrentPassword,
            maxLength: 1024
        },
        {
            name: 'new',
            label: 'Новый пароль',
            autoComplete: 'new-password',
            value: data.newPassword,
            onChange: data.setNewPassword,
            maxLength: 72
        },
        {
            name: 'confirm',
            label: 'Повторите пароль',
            autoComplete: 'new-password',
            value: data.passwordConfirm,
            onChange: data.setPasswordConfirm,
            maxLength: 72
        }
    ];

    return (
        <form
            className={styles.passwordPanel}
            onSubmit={data.handlePasswordSubmit}
        >
            <h3 className={styles.passwordTitle}>
                Изменить пароль
            </h3>

            <p className={styles.caption}>
                Минимум 15 символов. После смены пароля
                потребуется войти заново.
            </p>

            <div className={styles.passwordFields}>
                {fields.map(field => (
                    <div key={field.name} className={styles.field}>
                        <label
                            className={styles.label}
                            htmlFor={`profile-password-${field.name}`}
                        >
                            {field.label}
                        </label>

                        <TextInput
                            id={`profile-password-${field.name}`}
                            className={styles.passwordInput}
                            unstyled
                            type="password"
                            autoComplete={field.autoComplete}
                            value={field.value}
                            onChange={field.onChange}
                            disabled={data.isSaving}
                            maxLength={field.maxLength}
                            required
                        />
                    </div>
                ))}
            </div>

            {data.passwordError && (
                <p className={styles.error} role="alert">
                    {data.passwordError}
                </p>
            )}

            <div className={styles.formActions}>
                <Button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={data.isSaving}
                    text={
                        data.isSaving
                            ? 'Сохраняем…'
                            : 'Сохранить пароль'
                    }
                />
            </div>
        </form>
    );
}

export default PasswordForm;