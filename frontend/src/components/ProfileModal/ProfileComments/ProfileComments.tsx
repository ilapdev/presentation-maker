import Button from '../../Button/Button';
import type { ProfileState } from '../../UserProfile/hooks/useProfile';
import styles from '../ProfileModal.module.css';

type ProfileCommentsProps = {
    data: ProfileState;
};

function formatDate(value: string | null): string {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleDateString('ru-RU');
}

function ProfileComments({ data }: ProfileCommentsProps) {
    return (
        <>
            <div className={styles.commentsHeader}>
                <p className={styles.caption}>
                    Комментарии к вашим презентациям и ответы вам.
                </p>

                <Button
                    className={styles.secondaryButton}
                    onClick={data.refreshComments}
                    disabled={data.isCommentsLoading}
                    text="Обновить"
                />
            </div>

            <div className={styles.commentsList}>
                {data.comments.map(comment => (
                    <div key={comment.id} className={styles.commentCard}>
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
                            {comment.isReply ? 'Ответ вам' : 'Комментарий'}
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
                        text="Повторить"
                    />
                </div>
            )}

            {!data.isCommentsLoading && !data.commentsError && (
                data.comments.length === 0 ? (
                    <p className={styles.status}>
                        Пока нет входящих комментариев.
                    </p>
                ) : (
                    data.hasMoreComments && (
                        <Button
                            className={styles.secondaryButton}
                            onClick={data.loadMoreComments}
                            text="Показать ещё"
                        />
                    )
                )
            )}
        </>
    );
}

export default ProfileComments;