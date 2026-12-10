import { useState } from 'react';
import type { MouseEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
    getComments,
    getActiveTool
} from '../store/slices/selectors';
import {
    addComment,
    removeComment,
    resolveComment
} from '../store/slices/commentsSlice';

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

    const [position, setPosition] =
        useState<CommentPosition | null>(null);

    const [activeCommentId, setActiveCommentId] =
        useState<string | null>(null);

    const [text, setText] = useState('');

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
        if (activeTool !== 'comment' || !user) return;

        const rect = event.currentTarget.getBoundingClientRect();

        setPosition({
            x: (event.clientX - rect.left) / rect.width,
            y: (event.clientY - rect.top) / rect.height
        });

        setActiveCommentId(null);
        setText('');
    }

    function handleAddComment() {
        if (!position || !text.trim() || !user) return;

        const id = crypto.randomUUID();

        dispatch(addComment({
            id,
            presentationId,
            slideId,
            userId: user.id,
            authorEmail: user.email,
            text: text.trim(),
            x: position.x,
            y: position.y,
            createdAt: new Date().toISOString(),
            resolved: false,
            parentId: null
        }));

        setPosition(null);
        setText('');
        setActiveCommentId(id);
    }

    function handleOpenComment(id: string) {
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

    function handleRemoveComment(id: string) {
        dispatch(removeComment(id));
        handleCloseComment();
    }

    function handleResolveComment(id: string) {
        dispatch(resolveComment(id));
        handleCloseComment();
    }

    return {
        activeTool,
        slideComments,
        activeComment,
        position,
        text,
        setText,
        handleLayerClick,
        handleAddComment,
        handleOpenComment,
        handleCloseComment,
        handleRemoveComment,
        handleResolveComment
    };
}