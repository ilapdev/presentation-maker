import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
    getComments,
    getActiveTool,
    getPresentation
} from '../store/slices/selectors';
import {
    addCommentAsync,
    removeCommentAsync,
    resolveCommentAsync
} from '../store/slices/commentsSlice';
import { savePresentationAsync } from '../store/slices/serverSlice';
import { setToast } from '../store/slices/uiSlice';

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

    function handleLayerClick(event: MouseEvent<HTMLDivElement>) {
        if (activeTool !== 'comment' || !user || saving) return;

        const rect = event.currentTarget.getBoundingClientRect();

        if (rect.width === 0 || rect.height === 0) return;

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
        if (
            !position ||
            !text.trim() ||
            !user ||
            !presentation ||
            presentation.id !== presentationId ||
            pendingRef.current
        ) return;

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
                    text: text.trim(),
                    x: position.x,
                    y: position.y
                })
            ).unwrap();

            setPosition(null);
            setText('');
            setActiveCommentId(comment.id);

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

    function handleOpenComment(id: string) {
        if (saving) return;

        setPosition(null);
        setText('');

        setActiveCommentId(
            previousId => previousId === id ? null : id
        );
    }

    function handleCloseComment() {
        setPosition(null);
        setActiveCommentId(null);
        setText('');
    }

    async function handleRemoveComment(id: string) {
        try {
            await dispatch(
                removeCommentAsync(id)
            ).unwrap();

            handleCloseComment();

            dispatch(setToast({
                message: 'Comment deleted',
                type: 'success'
            }));
        } catch {
            dispatch(setToast({
                message: 'Failed to delete comment',
                type: 'error'
            }));
        }
    }

    async function handleResolveComment(id: string) {
        try {
            await dispatch(
                resolveCommentAsync(id)
            ).unwrap();

            handleCloseComment();

            dispatch(setToast({
                message: 'Comment resolved',
                type: 'success'
            }));
        } catch {
            dispatch(setToast({
                message: 'Failed to resolve comment',
                type: 'error'
            }));
        }
    }

    return {
        activeTool,
        slideComments,
        activeComment,
        position,
        text,
        setText,
        saving,
        handleLayerClick,
        handleAddComment,
        handleOpenComment,
        handleCloseComment,
        handleRemoveComment,
        handleResolveComment
    };
}