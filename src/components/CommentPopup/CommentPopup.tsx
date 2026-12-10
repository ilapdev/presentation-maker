import styles from './CommentPopup.module.css';
import type { SlideComment } from '../../types/comment';

type CommentPopupProps = {
    x: number;
    y: number;
    text: string;
    comment?: SlideComment;
    canManage?: boolean;
    onTextChange: (text: string) => void;
    onSubmit: () => void;
    onClose: () => void;
    onRemove: () => void;
    onResolve: () => void;
};

function CommentPopup({
    x,
    y,
    text,
    comment,
    canManage = false,
    onTextChange,
    onSubmit,
    onClose,
    onRemove,
    onResolve
}: CommentPopupProps) {
    return (
        <div
            className={styles.popup}
            style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                transform: `translate(
                    ${x > 0.65 ? 'calc(-100% - 12px)' : '12px'},
                    ${y > 0.65 ? '-100%' : '0'}
                )`
            }}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
        >
            <div className={styles.header}>
                <span>Comment</span>

                <div className={styles.actions}>
                    {comment && canManage && (
                        <button
                            type="button"
                            onClick={onResolve}
                            title="Resolve comment"
                        >
                            ✓
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={onClose}
                        title="Close"
                    >
                        ×
                    </button>
                </div>
            </div>

            {comment ? (
                <div className={styles.content}>
                    <div className={styles.author}>
                        <div className={styles.avatar}>
                            {comment.authorEmail
                                .charAt(0)
                                .toUpperCase()}
                        </div>

                        <span>
                            {comment.authorEmail.split('@')[0]}
                        </span>
                    </div>

                    <p className={styles.message}>
                        {comment.text}
                    </p>

                    {canManage && (
                        <button
                            type="button"
                            className={styles.removeButton}
                            onClick={onRemove}
                        >
                            Delete comment
                        </button>
                    )}
                </div>
            ) : (
                <div className={styles.content}>
                    <textarea
                        autoFocus
                        className={styles.textarea}
                        placeholder="Write a comment..."
                        value={text}
                        onChange={(event) =>
                            onTextChange(event.target.value)
                        }
                    />

                    <button
                        type="button"
                        className={styles.submitButton}
                        disabled={!text.trim()}
                        onClick={onSubmit}
                    >
                        Send
                    </button>
                </div>
            )}
        </div>
    );
}

export default CommentPopup;