import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
    getComments,
    getActiveTool,
    getPresentation
} from '../../../store/slices/selectors';
import {
    addCommentAsync,
    removeCommentAsync,
    resolveCommentAsync
} from '../../../store/slices/commentsSlice';
import { savePresentationAsync } from '../../../store/slices/serverSlice';
import { setToast } from '../../../store/slices/uiSlice';

type CommentPosition = {
    x: number;
    y: number;
};

type CommentAuthor = {
    id: string;
    email: string;
};

export function useComments(
    presentationId: string,
    slideId: string,
    user: CommentAuthor | null
) {
    const dispatch = useAppDispatch();

    const comments = useAppSelector(getComments);
    const activeTool = useAppSelector(getActiveTool);
    const presentation = useAppSelector(getPresentation);

    const [position, setPosition] =
        useState<CommentPosition | null>(null);

    const [activeCommentId, setActiveCommentId] =
        useState<string | null>(null);

    const [text, setText] = useState('');
    const [saving, setSaving] = useState(false);

    const pendingRef = useRef(false);
    const layerRef = useRef<HTMLDivElement>(null);
    const contextRef = useRef(0);

    const slideComments = comments.filter(
        comment =>
            comment.presentationId === presentationId &&
            comment.slideId === slideId &&
            !comment.resolved &&
            comment.parentId === null
    );

    const activeComment = slideComments.find(
        comment => comment.id === activeCommentId
    );

    const replies = activeComment
        ? comments.filter(comment =>
            comment.parentId === activeComment.id &&
            comment.presentationId === presentationId &&
            comment.slideId === slideId &&
            !comment.resolved
        ).sort((first, second) =>
            first.createdAt.localeCompare(second.createdAt)
        )
        : [];

    useEffect(() => {
        if (activeTool !== 'comment') {
            contextRef.current++;
            setPosition(null);
            setActiveCommentId(null);
            setText('');
        }
    }, [activeTool]);

    useEffect(() => {
        contextRef.current++;
        setPosition(null);
        setActiveCommentId(null);
        setText('');

        return () => {
            contextRef.current++;
        };
    }, [presentationId, slideId]);

    useEffect(() => {
        if (!position && !activeCommentId) {
            return;
        }

        function handleOutsideClick(event: globalThis.MouseEvent) {
            if (
                event.target instanceof Node &&
                layerRef.current &&
                !layerRef.current.contains(event.target)
            ) {
                handleCloseComment();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                handleCloseComment();
            }
        }

        document.addEventListener('click', handleOutsideClick, true);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('click', handleOutsideClick, true);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [position, activeCommentId]);

    function handleLayerClick(event: MouseEvent<HTMLDivElement>) {
        if (pendingRef.current) {
            return;
        }

        if (position || activeCommentId) {
            handleCloseComment();
            return;
        }

        if (activeTool !== 'comment' || !user) {
            return;
        }

        const rect = event.currentTarget.getBoundingClientRect();

        if (rect.width === 0 || rect.height === 0) {
            return;
        }

        setPosition({
            x: Math.max(0, Math.min(
                1,
                (event.clientX - rect.left) / rect.width
            )),
            y: Math.max(0, Math.min(
                1,
                (event.clientY - rect.top) / rect.height
            ))
        });

        setActiveCommentId(null);
        setText('');
    }

    async function handleAddComment() {
        const message = text.trim();

        if (
            !position ||
            !message ||
            message.length > 5000 ||
            !user ||
            !presentation ||
            presentation.id !== presentationId ||
            pendingRef.current
        ) {
            return;
        }

        const context = contextRef.current;

        pendingRef.current = true;
        setSaving(true);

        try {
            await dispatch(
                savePresentationAsync(presentation)
            ).unwrap();

            const comment = await dispatch(
                addCommentAsync({
                    presentationId,
                    slideId,
                    text: message,
                    x: position.x,
                    y: position.y
                })
            ).unwrap();

            if (contextRef.current === context) {
                setPosition(null);
                setText('');
                setActiveCommentId(comment.id);
            }

            dispatch(setToast({
                message: 'Comment added',
                type: 'success'
            }));
        } catch {
            dispatch(setToast({
                message: 'Failed to add comment',
                type: 'error'
            }));
        } finally {
            pendingRef.current = false;
            setSaving(false);
        }
    }

    async function handleAddReply() {
        const message = text.trim();

        if (
            !activeComment ||
            !message ||
            message.length > 5000 ||
            !user ||
            pendingRef.current
        ) {
            return;
        }

        const context = contextRef.current;

        pendingRef.current = true;
        setSaving(true);

        try {
            await dispatch(
                addCommentAsync({
                    presentationId,
                    slideId,
                    text: message,
                    x: activeComment.x,
                    y: activeComment.y,
                    parentId: activeComment.id
                })
            ).unwrap();

            if (contextRef.current === context) {
                setText('');
            }

            dispatch(setToast({
                message: 'Reply added',
                type: 'success'
            }));
        } catch {
            dispatch(setToast({
                message: 'Failed to add reply',
                type: 'error'
            }));
        } finally {
            pendingRef.current = false;
            setSaving(false);
        }
    }

    function handleOpenComment(id: string) {
        if (pendingRef.current) {
            return;
        }

        setPosition(null);
        setText('');

        setActiveCommentId(
            previousId => previousId === id ? null : id
        );
    }

    function handleCloseComment() {
        if (pendingRef.current) {
            return;
        }

        setPosition(null);
        setActiveCommentId(null);
        setText('');
    }

    async function handleRemoveComment(id: string) {
        if (pendingRef.current) {
            return;
        }

        const context = contextRef.current;
        const isRootComment = id === activeCommentId;

        pendingRef.current = true;
        setSaving(true);

        try {
            await dispatch(
                removeCommentAsync(id)
            ).unwrap();

            if (isRootComment && contextRef.current === context) {
                setActiveCommentId(null);
                setPosition(null);
                setText('');
            }

            dispatch(setToast({
                message: isRootComment ? 'Comment deleted' : 'Reply deleted',
                type: 'success'
            }));
        } catch {
            dispatch(setToast({
                message: isRootComment
                    ? 'Failed to delete comment'
                    : 'Failed to delete reply',
                type: 'error'
            }));
        } finally {
            pendingRef.current = false;
            setSaving(false);
        }
    }

    async function handleResolveComment(id: string) {
        if (pendingRef.current) {
            return;
        }

        const context = contextRef.current;

        pendingRef.current = true;
        setSaving(true);

        try {
            await dispatch(
                resolveCommentAsync(id)
            ).unwrap();

            if (contextRef.current === context) {
                setActiveCommentId(null);
                setPosition(null);
                setText('');
            }

            dispatch(setToast({
                message: 'Comment resolved',
                type: 'success'
            }));
        } catch {
            dispatch(setToast({
                message: 'Failed to resolve comment',
                type: 'error'
            }));
        } finally {
            pendingRef.current = false;
            setSaving(false);
        }
    }

    return {
        layerRef,
        activeTool,
        slideComments,
        activeComment,
        replies,
        position,
        text,
        setText,
        saving,
        handleLayerClick,
        handleAddComment,
        handleAddReply,
        handleOpenComment,
        handleCloseComment,
        handleRemoveComment,
        handleResolveComment
    };
}
