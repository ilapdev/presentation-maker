import { useState } from 'react';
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
    authorEmail?: string;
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
    authorEmail = '',
    canManage = false,
    onTextChange,
    onSubmit,
    onClose,
    onRemove,
    onResolve
}: CommentPopupProps) {
    const [menu, setMenu] = useState<'thread' | 'message' | null>(null);

    const time = formatCommentTime(comment?.createdAt);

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
                                    <div className={styles.menuAnchor}>
                                        <Button
                                            className={styles.iconButton}
                                            title="Thread menu"
                                            onClick={() =>
                                                setMenu(menu === 'thread' ? null : 'thread')
                                            }
                                        >
                                            <img src={menuIcon} alt="" />
                                        </Button>

                                        {menu === 'thread' && (
                                            <div className={styles.menu}>
                                                <Button
                                                    className={styles.menuItem}
                                                    text="Delete comment"
                                                    onClick={onRemove}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <Button
                                        className={styles.iconButton}
                                        title="Resolve comment"
                                        onClick={onResolve}
                                    >
                                        <img src={resolveIcon} alt="" />
                                    </Button>
                                </>
                            )}

                            <Button
                                className={styles.iconButton}
                                title="Close"
                                onClick={onClose}
                            >
                                <img src={closeIcon} alt="" />
                            </Button>
                        </div>
                    </div>

                    <div className={styles.content}>
                        <div className={styles.messageRow}>
                            <span className={styles.avatar}>
                                {comment.authorEmail.charAt(0).toUpperCase()}
                            </span>

                            <div className={styles.messageBody}>
                                <div className={styles.author}>
                                    <span>
                                        {comment.authorEmail.split('@')[0]}
                                    </span>

                                    <time>{time}</time>
                                </div>

                                <p className={styles.message}>
                                    {comment.text}
                                </p>
                            </div>

                            {canManage && (
                                <div className={styles.menuAnchor}>
                                    <Button
                                        className={`${styles.iconButton} ${styles.smallButton}`}
                                        title="Message menu"
                                        onClick={() =>
                                            setMenu(menu === 'message' ? null : 'message')
                                        }
                                    >
                                        <img src={menuIcon} alt="" />
                                    </Button>

                                    {menu === 'message' && (
                                        <div className={styles.menu}>
                                            <Button
                                                className={styles.menuItem}
                                                text="Delete comment"
                                                onClick={onRemove}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className={styles.divider} />

                        <div className={styles.replyRow}>
                            <span className={`${styles.avatar} ${styles.replyAvatar}`}>
                                {authorEmail.charAt(0).toUpperCase()}
                            </span>

                            <div className={styles.replyField}>
                                <input
                                    placeholder="Reply"
                                    disabled
                                    title="Replies are not available yet"
                                />

                                <Button
                                    className={`${styles.sendButton} ${styles.replySend}`}
                                    disabled
                                    title="Send reply"
                                >
                                    <img src={disabledSendIcon} alt="" />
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
                        onChange={event => onTextChange(event.target.value)}
                        onKeyDown={event => {
                            if (
                                event.key === 'Enter' &&
                                !event.shiftKey &&
                                !event.nativeEvent.isComposing
                            ) {
                                event.preventDefault();

                                if (text.trim()) {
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
                            className={styles.sendButton}
                            disabled={!text.trim()}
                            onClick={onSubmit}
                            title="Send comment"
                        >
                            <img
                                src={text.trim() ? sendIcon : disabledSendIcon}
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