import styles from './CommentPin.module.css';
import Button from '../Button/Button';
import { formatCommentTime } from '../../functions/formatCommentTime';

type CommentPinProps = {
    x: number;
    y: number;
    authorEmail: string;
    previewText?: string;
    createdAt?: string;
    isActive?: boolean;
    isDraft?: boolean;
    onClick: () => void;
};

function CommentPin({
    x,
    y,
    authorEmail,
    previewText,
    createdAt,
    isActive = false,
    isDraft = false,
    onClick
}: CommentPinProps) {
    const hasPreview = !isActive && !isDraft && !!previewText;
    const time = formatCommentTime(createdAt);

    return (
        <Button
            className={`${styles.pin} ${
                isDraft ? styles.draft : isActive ? styles.active : ''
            } ${hasPreview ? styles.expandable : ''}`}
            style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`
            }}
            onClick={event => {
                event.stopPropagation();
                onClick();
            }}
        >
            {!isDraft && (
                <span className={styles.avatar}>
                    {authorEmail.charAt(0).toUpperCase()}
                </span>
            )}

            {hasPreview && (
                <span className={styles.preview}>
                    <span className={styles.header}>
                        <span className={styles.author}>
                            {authorEmail.split('@')[0]}
                        </span>

                        <time className={styles.time}>
                            {time}
                        </time>
                    </span>

                    <span className={styles.text}>
                        {previewText}
                    </span>
                </span>
            )}
        </Button>
    );
}

export default CommentPin;