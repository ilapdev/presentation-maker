import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';

import { useProfile } from '../UserProfile/hooks/useProfile';
import type { ReceivedComment } from '../../services/profile';

import closeIcon from '../../assets/images/Close.svg';
import styles from './ProfileModal.module.css';

type ProfileModalProps = {
    modalRef: RefObject<HTMLDivElement | null>;
    userName: string;
    email?: string;
    initial: string;
    onClose: () => void;
};

function formatDate(value: string | null): string {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleDateString('ru-RU');
}

function ProfileModal({
    modalRef,
    userName,
    email,
    initial,
    onClose
}: ProfileModalProps) {
    const [activeTab, setActiveTab] =
        useState<'profile' | 'comments'>('profile');

    const data = useProfile(activeTab);

    const profile = data.profile;
    const comments: ReceivedComment[] = data.comments;

    useEffect(() => {
        modalRef.current
            ?.querySelector<HTMLButtonElement>('button')
            ?.focus({ preventScroll: true });
    }, [modalRef]);

    const passwordFields = [
        {
            name: 'current',
            label: 'Текущий пароль',
            autoComplete: 'current-password',
            value: data.currentPassword,
            onChange: data.setCurrentPassword
        },
        {
            name: 'new',
            label: 'Новый пароль',
            autoComplete: 'new-password',
            value: data.newPassword,
            onChange: data.setNewPassword
        },
        {
            name: 'confirm',
            label: 'Повторите пароль',
            autoComplete: 'new-password',
            value: data.passwordConfirm,
            onChange: data.setPasswordConfirm
        }
    ];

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
                    <Button
                        className={`${styles.tabButton} ${
                            activeTab === 'profile'
                                ? styles.activeTab
                                : ''
                        }`}
                        aria-pressed={activeTab === 'profile'}
                        onClick={() => setActiveTab('profile')}
                    >
                        Профиль
                    </Button>

                    <Button
                        className={`${styles.tabButton} ${
                            activeTab === 'comments'
                                ? styles.activeTab
                                : ''
                        }`}
                        aria-pressed={activeTab === 'comments'}
                        onClick={() => setActiveTab('comments')}
                    >
                        Комментарии
                    </Button>
                </div>

                <div className={styles.content}>
                    {activeTab === 'profile' && (
                        <>
                            <div className={styles.identity}>
                                <span className={styles.avatar}>
                                    {initial}
                                </span>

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
                                    >
                                        Повторить
                                    </Button>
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
                                                {formatDate(profile.createdAt)}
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

                                    {profile.canChangePassword && (
                                        <form
                                            className={styles.passwordPanel}
                                            onSubmit={data.handlePasswordSubmit}
                                        >
                                            <h3 className={styles.passwordTitle}>
                                                Изменить пароль
                                            </h3>

                                            <p className={styles.caption}>
                                                Минимум 15 символов. После смены
                                                пароля потребуется войти заново.
                                            </p>

                                            <div className={styles.passwordFields}>
                                                {passwordFields.map(field => (
                                                    <div
                                                        key={field.name}
                                                        className={styles.field}
                                                    >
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
                                                            maxLength={
                                                                field.name === 'current'
                                                                    ? 1024
                                                                    : 72
                                                            }
                                                            required
                                                        />
                                                    </div>
                                                ))}
                                            </div>

                                            {data.passwordError && (
                                                <p
                                                    className={styles.error}
                                                    role="alert"
                                                >
                                                    {data.passwordError}
                                                </p>
                                            )}

                                            <div className={styles.formActions}>
                                                <Button
                                                    type="submit"
                                                    className={styles.primaryButton}
                                                    disabled={data.isSaving}
                                                >
                                                    {data.isSaving
                                                        ? 'Сохраняем…'
                                                        : 'Сохранить пароль'}
                                                </Button>
                                            </div>
                                        </form>
                                    )}

                                    {!profile.canChangePassword && (
                                        <p className={styles.notice}>
                                            Вы входите через Google. Пароль меняется
                                            в настройках Google-аккаунта.
                                        </p>
                                    )}
                                </>
                            )}
                        </>
                    )}

                    {activeTab === 'comments' && (
                        <>
                            <div className={styles.commentsHeader}>
                                <p className={styles.caption}>
                                    Комментарии к вашим презентациям и ответы вам.
                                </p>

                                <Button
                                    className={styles.secondaryButton}
                                    onClick={data.refreshComments}
                                    disabled={data.isCommentsLoading}
                                >
                                    Обновить
                                </Button>
                            </div>

                            <div className={styles.commentsList}>
                                {comments.map(comment => (
                                    <div
                                        key={comment.id}
                                        className={styles.commentCard}
                                    >
                                        <div className={styles.commentHeader}>
                                            <span className={styles.commentAuthor}>
                                                {comment.authorEmail}
                                            </span>

                                            <time
                                                className={styles.commentDate}
                                                dateTime={comment.createdAt ?? undefined}
                                            >
                                                {formatDate(comment.createdAt)}
                                            </time>
                                        </div>

                                        <p className={styles.commentContext}>
                                            {comment.isReply
                                                ? 'Ответ вам'
                                                : 'Комментарий'}
                                            {' · '}
                                            {comment.presentationName}
                                        </p>

                                        <p className={styles.commentText}>
                                            {comment.text}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {data.isCommentsLoading && (
                                <p className={styles.status} role="status">
                                    Загружаем комментарии…
                                </p>
                            )}

                            {data.commentsError && (
                                <div className={styles.feedback}>
                                    <p className={styles.error} role="alert">
                                        {data.commentsError}
                                    </p>

                                    <Button
                                        className={styles.secondaryButton}
                                        onClick={data.retryComments}
                                        disabled={data.isCommentsLoading}
                                    >
                                        Повторить
                                    </Button>
                                </div>
                            )}

                            {!data.isCommentsLoading &&
                                !data.commentsError &&
                                comments.length === 0 && (
                                    <p className={styles.status}>
                                        Пока нет входящих комментариев.
                                    </p>
                                )}

                            {!data.isCommentsLoading &&
                                !data.commentsError &&
                                data.hasMoreComments && (
                                    <Button
                                        className={styles.secondaryButton}
                                        onClick={data.loadMoreComments}
                                    >
                                        Показать ещё
                                    </Button>
                                )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProfileModal;