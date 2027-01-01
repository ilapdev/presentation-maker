import { useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';

import Button from '../Button/Button';

import type { SlideComment } from '../../types/comment';
import { formatCommentTime } from '../../functions/formatCommentTime';
import { MAX_COMMENT_LENGTH } from '../../domain/comments';

import sendIcon from '../../assets/images/comment-send.svg';
import disabledSendIcon from '../../assets/images/comment-send-disabled.svg';
import closeIcon from '../../assets/images/close_comment.svg';
import settingsIcon from '../../assets/images/Setting.svg';
import resolveIcon from '../../assets/images/make_as_resolved.svg';

import styles from './CommentPopup.module.css';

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
    onRemove?: (commentId: string) => void;
    onResolve?: () => void;
};

type OpenMenu =
    | { type: 'thread' }
    | { type: 'message'; id: string }
    | null;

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
    const [openMenu, setOpenMenu] = useState<OpenMenu>(null);

    const menuKey = openMenu?.type === 'message'
        ? `message-${openMenu.id}`
        : 'thread';

    const messages = comment ? [comment, ...replies] : [];

    const canManage = Boolean(comment && currentUserId === comment.userId);
    const canReply = Boolean(currentUserId);

    const trimmedText = text.trim();

    const canSubmit =
        !saving &&
        Boolean(trimmedText) &&
        trimmedText.length <= MAX_COMMENT_LENGTH &&
        (!comment || canReply);

    const offsetX = x > 0.55 ? 'calc(-100% - 10px)' : '44px';
    const offsetY = y > 0.65 ? '-100%' : '-34px';

    useEffect(() => {
        if (!openMenu) {
            return;
        }

        function handleOutsideClick(event: globalThis.MouseEvent) {
            const target = event.target;

            if (
                target instanceof Element &&
                target.closest(`[data-menu="${menuKey}"]`)
            ) {
                return;
            }

            setOpenMenu(null);
        }

        document.addEventListener('mousedown', handleOutsideClick);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [openMenu, menuKey]);

    useEffect(() => {
        setOpenMenu(null);
    }, [comment?.id]);

    function toggleThreadMenu() {
        setOpenMenu(previousMenu =>
            previousMenu?.type === 'thread'
                ? null
                : { type: 'thread' }
        );
    }

    function toggleMessageMenu(messageId: string) {
        setOpenMenu(previousMenu =>
            previousMenu?.type === 'message' &&
            previousMenu.id === messageId
                ? null
                : {
                    type: 'message',
                    id: messageId
                }
        );
    }

    function handleRemoveComment(commentId: string) {
        setOpenMenu(null);
        onRemove?.(commentId);
    }

    function handlePopupKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        event.stopPropagation();

        if (event.key === 'Escape') {
            onClose();
        }
    }

    function handleSubmitKeyDown(
        event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
            return;
        }

        if (
            event.currentTarget instanceof HTMLTextAreaElement &&
            event.shiftKey
        ) {
            return;
        }

        event.preventDefault();

        if (canSubmit) {
            onSubmit();
        }
    }

    return (
        <div
            className={`${styles.popup} ${!comment ? styles.draft : ''}`}
            style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                transform: `translate(${offsetX}, ${offsetY})`
            }}
            onClick={event => event.stopPropagation()}
            onKeyDown={handlePopupKeyDown}
        >
            {comment ? (
                <>
                    <div className={styles.header}>
                        <span>Comment</span>

                        <div className={styles.actions}>
                            {canManage && onRemove && (
                                <div
                                    className={styles.menuAnchor}
                                    data-menu="thread"
                                >
                                    <Button
                                        className={styles.iconButton}
                                        title="Thread menu"
                                        disabled={saving}
                                        onClick={toggleThreadMenu}
                                    >
                                        <img src={settingsIcon} alt="" />
                                    </Button>

                                    {openMenu?.type === 'thread' && (
                                        <div className={styles.menu}>
                                            <Button
                                                className={styles.menuItem}
                                                text="Delete comment"
                                                disabled={saving}
                                                onClick={() =>
                                                    handleRemoveComment(comment.id)
                                                }
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {canManage && onResolve && (
                                <Button
                                    className={styles.iconButton}
                                    title="Resolve comment"
                                    disabled={saving}
                                    onClick={onResolve}
                                >
                                    <img src={resolveIcon} alt="" />
                                </Button>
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

                                {currentUserId === message.userId && onRemove && (
                                    <div
                                        className={styles.menuAnchor}
                                        data-menu={`message-${message.id}`}
                                    >
                                        <Button
                                            className={`${styles.iconButton} ${styles.smallButton}`}
                                            title="Message menu"
                                            disabled={saving}
                                            onClick={() =>
                                                toggleMessageMenu(message.id)
                                            }
                                        >
                                            <img src={settingsIcon} alt="" />
                                        </Button>

                                        {openMenu?.type === 'message' &&
                                            openMenu.id === message.id && (
                                                <div className={styles.menu}>
                                                    <Button
                                                        className={styles.menuItem}
                                                        text={
                                                            message.parentId === null
                                                                ? 'Delete comment'
                                                                : 'Delete reply'
                                                        }
                                                        disabled={saving}
                                                        onClick={() =>
                                                            handleRemoveComment(message.id)
                                                        }
                                                    />
                                                </div>
                                            )}
                                    </div>
                                )}
                            </div>
                        ))}

                        <div className={styles.divider} />

                        <div className={styles.replyRow}>
                            <span
                                className={`${styles.avatar} ${styles.replyAvatar}`}
                            >
                                {authorEmail.charAt(0).toUpperCase()}
                            </span>

                            <div className={styles.replyField}>
                                <input
                                    placeholder="Reply"
                                    aria-label="Reply"
                                    value={text}
                                    maxLength={MAX_COMMENT_LENGTH}
                                    disabled={saving || !canReply}
                                    onChange={event =>
                                        onTextChange(event.target.value)
                                    }
                                    onKeyDown={handleSubmitKeyDown}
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
                        maxLength={MAX_COMMENT_LENGTH}
                        disabled={saving}
                        onChange={event =>
                            onTextChange(event.target.value)
                        }
                        onKeyDown={handleSubmitKeyDown}
                    />

                    <div className={styles.toolbar}>
                        <Button
                            className={styles.sendButton}
                            disabled={!canSubmit}
                            title="Send comment"
                            onClick={onSubmit}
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