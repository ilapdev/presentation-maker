import { useEffect, useState } from 'react';
import styles from './CommentPopup.module.css';
import type { SlideComment } from '../../types/comment';
import { formatCommentTime } from '../../functions/formatCommentTime';
import Button from '../Button/Button';
import sendIcon from '../../assets/images/comment-send.svg';
import menuIcon from '../../assets/images/comment-menu.svg';
import resolveIcon from '../../assets/images/comment-resolve.svg';
import closeIcon from '../../assets/images/comment-close.svg';
import disabledSendIcon from '../../assets/images/comment-send-disabled.svg';

type CommentPopupProps = {
    x: number;
    y: number;
    text: string;
    comment?: SlideComment;
    replies?: SlideComment[];
    authorEmail?: string;
    currentUserId?: string;
    saving?: boolean;
    onTextChange: (text: string) => void;
    onSubmit: () => void;
    onClose: () => void;
    onRemove: (id: string) => void;
    onResolve: () => void;
};

type OpenMenu = {
    type: 'thread';
} | {
    type: 'message';
    id: string;
} | null;

function CommentPopup({
    x,
    y,
    text,
    comment,
    replies = [],
    authorEmail = '',
    currentUserId,
    saving = false,
    onTextChange,
    onSubmit,
    onClose,
    onRemove,
    onResolve
}: CommentPopupProps) {
    const [menu, setMenu] = useState<OpenMenu>(null);
    const menuKey = menu?.type === 'message'
        ? `message-${menu.id}`
        : 'thread';

    useEffect(() => {
        if (!menu) return;

        function handleMouseDown(event: globalThis.MouseEvent) {
            const target = event.target as Element | null;

            if (target?.closest(`[data-menu="${menuKey}"]`)) {
                return;
            }

            setMenu(null);
        }

        document.addEventListener('mousedown', handleMouseDown);

        return () => {
            document.removeEventListener('mousedown', handleMouseDown);
        };
    }, [menuKey]);

    useEffect(() => {
        setMenu(null);
    }, [comment?.id]);

    const messages = comment ? [comment, ...replies] : [];
    const canManage = !!comment && currentUserId === comment.userId;
    const canReply = !!currentUserId;
    const canSubmit = !saving && !!text.trim() &&
        text.trim().length <= 5000 && (!comment || canReply);

    return (
        <div
            className={`${styles.popup} ${!comment ? styles.draft : ''}`}
            style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                transform: `translate(${x > 0.55 ? 'calc(-100% - 10px)' : '44px'}, ${y > 0.65 ? '-100%' : '-34px'})`
            }}
            onClick={event => event.stopPropagation()}
            onKeyDown={event => {
                event.stopPropagation();

                if (event.key === 'Escape') {
                    onClose();
                }
            }}
        >
            {comment ? (
                <>
                    <div className={styles.header}>
                        <span>Comment</span>

                        <div className={styles.actions}>
                            {canManage && (
                                <>
                                    <div
                                        className={styles.menuAnchor}
                                        data-menu="thread"
                                    >
                                        <Button
                                            className={styles.iconButton}
                                            title="Thread menu"
                                            disabled={saving}
                                            onClick={() =>
                                                setMenu(previous =>
                                                    previous?.type === 'thread'
                                                        ? null
                                                        : { type: 'thread' }
                                                )
                                            }
                                        >
                                            <img src={menuIcon} alt="" />
                                        </Button>

                                        {menu?.type === 'thread' && (
                                            <div className={styles.menu}>
                                                <Button
                                                    className={styles.menuItem}
                                                    text="Delete comment"
                                                    disabled={saving}
                                                    onClick={() => {
                                                        setMenu(null);
                                                        onRemove(comment.id);
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <Button
                                        className={styles.iconButton}
                                        title="Resolve comment"
                                        disabled={saving}
                                        onClick={onResolve}
                                    >
                                        <img src={resolveIcon} alt="" />
                                    </Button>
                                </>
                            )}

                            <Button
                                className={styles.iconButton}
                                title="Close"
                                disabled={saving}
                                onClick={onClose}
                            >
                                <img src={closeIcon} alt="" />
                            </Button>
                        </div>
                    </div>

                    <div className={styles.content}>
                        {messages.map(message => (
                            <div
                                key={message.id}
                                className={styles.messageRow}
                            >
                                <span className={styles.avatar}>
                                    {message.authorEmail.charAt(0).toUpperCase()}
                                </span>

                                <div className={styles.messageBody}>
                                    <div className={styles.author}>
                                        <span>
                                            {message.authorEmail.split('@')[0]}
                                        </span>

                                        <time dateTime={message.createdAt}>
                                            {formatCommentTime(message.createdAt)}
                                        </time>
                                    </div>

                                    <p className={styles.message}>
                                        {message.text}
                                    </p>
                                </div>

                                {currentUserId === message.userId && (
                                    <div
                                        className={styles.menuAnchor}
                                        data-menu={`message-${message.id}`}
                                    >
                                        <Button
                                            className={`${styles.iconButton} ${styles.smallButton}`}
                                            title="Message menu"
                                            disabled={saving}
                                            onClick={() =>
                                                setMenu(previous =>
                                                    previous?.type === 'message' &&
                                                    previous.id === message.id
                                                        ? null
                                                        : {
                                                            type: 'message',
                                                            id: message.id
                                                        }
                                                )
                                            }
                                        >
                                            <img src={menuIcon} alt="" />
                                        </Button>

                                        {menu?.type === 'message' &&
                                            menu.id === message.id && (
                                                <div className={styles.menu}>
                                                    <Button
                                                        className={styles.menuItem}
                                                        text={message.parentId === null
                                                            ? 'Delete comment'
                                                            : 'Delete reply'}
                                                        disabled={saving}
                                                        onClick={() => {
                                                            setMenu(null);
                                                            onRemove(message.id);
                                                        }}
                                                    />
                                                </div>
                                            )}
                                    </div>
                                )}
                            </div>
                        ))}

                        <div className={styles.divider} />

                        <div className={styles.replyRow}>
                            <span className={`${styles.avatar} ${styles.replyAvatar}`}>
                                {authorEmail.charAt(0).toUpperCase()}
                            </span>

                            <div className={styles.replyField}>
                                <input
                                    placeholder="Reply"
                                    aria-label="Reply"
                                    value={text}
                                    maxLength={5000}
                                    disabled={saving || !canReply}
                                    onChange={event =>
                                        onTextChange(event.target.value)
                                    }
                                    onKeyDown={event => {
                                        if (
                                            event.key === 'Enter' &&
                                            !event.nativeEvent.isComposing
                                        ) {
                                            event.preventDefault();

                                            if (canSubmit) {
                                                onSubmit();
                                            }
                                        }
                                    }}
                                />

                                <Button
                                    className={`${styles.sendButton} ${styles.replySend}`}
                                    disabled={!canSubmit}
                                    title="Send reply"
                                    onClick={onSubmit}
                                >
                                    <img
                                        src={canSubmit ? sendIcon : disabledSendIcon}
                                        alt=""
                                    />
                                </Button>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    <textarea
                        className={styles.textarea}
                        autoFocus
                        rows={2}
                        placeholder="Write a comment..."
                        value={text}
                        maxLength={5000}
                        disabled={saving}
                        onChange={event => onTextChange(event.target.value)}
                        onKeyDown={event => {
                            if (
                                event.key === 'Enter' &&
                                !event.shiftKey &&
                                !event.nativeEvent.isComposing
                            ) {
                                event.preventDefault();

                                if (canSubmit) {
                                    onSubmit();
                                }
                            }
                        }}
                    />

                    <div className={styles.toolbar}>
                        <Button
                            className={styles.mention}
                            disabled
                            title="Mentions are not available yet"
                        >
                            <span>@</span>
                            Mention
                        </Button>

                        <Button
                            className={styles.iconButton}
                            disabled={saving}
                            title="Close"
                            onClick={onClose}
                        >
                            <img src={closeIcon} alt="" />
                        </Button>

                        <Button
                            className={styles.sendButton}
                            disabled={!canSubmit}
                            onClick={onSubmit}
                            title="Send comment"
                        >
                            <img
                                src={canSubmit ? sendIcon : disabledSendIcon}
                                alt=""
                            />
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
}

export default CommentPopup;
