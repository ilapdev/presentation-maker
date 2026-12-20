import styles from './CommentPin.module.css';
import type { MouseEvent } from 'react';
import { formatCommentTime } from '../../functions/formatCommentTime';

type CommentPinProps = {
    x: number;
    y: number;
    authorEmail: string;
    previewText?: string;
    createdAt?: string;
    isActive?: boolean;
    dragging?: boolean;
    onDragStart?: (event: MouseEvent<HTMLButtonElement>) => void;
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
    dragging,
    onDragStart,
    isDraft = false,
    onClick
}: CommentPinProps) {
    const hasPreview = !dragging && !isActive && !isDraft && !!previewText;
    const time = formatCommentTime(createdAt);

    return (
        <button
            type="button"
            aria-label={previewText || 'Comment'}
            onMouseDown={event => {
                event.stopPropagation();
                onDragStart?.(event);
            }}
            className={`${styles.pin} ${
                isDraft ? styles.draft : isActive ? styles.active : ''
            } ${hasPreview ? styles.expandable : ''}`}
            style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                cursor: dragging ? 'grabbing' : onDragStart ? 'grab' : 'pointer',
                transition: dragging ? 'none' : undefined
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
        </button>
    );
}

export default CommentPin;