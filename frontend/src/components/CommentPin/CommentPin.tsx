import type { MouseEvent } from 'react';

import Button from '../Button/Button';
import { formatCommentTime } from '../../functions/formatCommentTime';

import styles from './CommentPin.module.css';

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
    dragging: isDragging = false,
    onDragStart,
    isDraft = false,
    onClick
}: CommentPinProps) {
    const hasPreview =
        !isDragging &&
        !isActive &&
        !isDraft &&
        Boolean(previewText);

    const commentTime = formatCommentTime(createdAt);
    const authorName = authorEmail.split('@')[0];
    const authorInitial = authorEmail.charAt(0).toUpperCase();

    const cursor = isDragging
        ? 'grabbing'
        : onDragStart
            ? 'grab'
            : 'pointer';

    function handleMouseDown(event: MouseEvent<HTMLButtonElement>) {
        event.stopPropagation();
        onDragStart?.(event);
    }

    function handleClick(event: MouseEvent<HTMLButtonElement>) {
        event.stopPropagation();
        onClick();
    }

    return (
        <Button
            className={`${styles.pin} ${
                isDraft ? styles.draft : isActive ? styles.active : ''
            } ${hasPreview ? styles.expandable : ''}`}
            style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                cursor,
                transition: isDragging ? 'none' : undefined
            }}
            onMouseDown={handleMouseDown}
            onClick={handleClick}
        >
            {!isDraft && (
                <span className={styles.avatar}>
                    {authorInitial}
                </span>
            )}

            {hasPreview && (
                <span className={styles.preview}>
                    <span className={styles.header}>
                        <span className={styles.author}>
                            {authorName}
                        </span>

                        <time className={styles.time}>
                            {commentTime}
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