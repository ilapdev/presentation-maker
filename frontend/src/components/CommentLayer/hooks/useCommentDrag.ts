import { useRef, useState } from 'react';
import type { MouseEvent, RefObject } from 'react';

import { useDomDrag } from '../../../hooks/useDomDrag';
import type { CommentMove } from '../../../services/comments';

import { useAppDispatch } from '../../../store/hooks';
import { moveCommentAsync } from '../../../store/slices/commentsSlice';
import { setToast } from '../../../store/slices/uiSlice';

const COMMENT_PIN_SIZE = 34;

type CommentDragOptions = {
    layerRef: RefObject<HTMLDivElement | null>;
    contextRef: RefObject<number>;
    pendingRef: RefObject<boolean>;
    setSaving: (value: boolean) => void;
};

export function useCommentDrag({
    layerRef,
    contextRef,
    pendingRef,
    setSaving
}: CommentDragOptions) {
    const dispatch = useAppDispatch();
    const { startDrag } = useDomDrag();

    const [moving, setMoving] = useState<CommentMove | null>(null);
    const ignoreClick = useRef(false);

    function handleDragStart(
        event: MouseEvent<HTMLButtonElement>,
        comment: CommentMove
    ) {
        const layer = layerRef.current;

        if (!layer || event.button !== 0 || pendingRef.current) {
            return;
        }

        const layerBounds = layer.getBoundingClientRect();

        if (
            !layerBounds.width ||
            !layerBounds.height ||
            !layer.offsetWidth ||
            !layer.offsetHeight
        ) {
            return;
        }

        const dragContext = contextRef.current;

        const maxX = Math.max(
            0,
            1 - COMMENT_PIN_SIZE / layer.offsetWidth
        );

        const minY = Math.min(
            1,
            COMMENT_PIN_SIZE / layer.offsetHeight
        );

        function getCommentPosition(
            deltaX: number,
            deltaY: number
        ): CommentMove {
            return {
                id: comment.id,
                x: Math.max(
                    0,
                    Math.min(maxX, comment.x + deltaX / layerBounds.width)
                ),
                y: Math.max(
                    minY,
                    Math.min(1, comment.y + deltaY / layerBounds.height)
                )
            };
        }

        startDrag(event, {
            onMove(deltaX, deltaY) {
                if (dragContext === contextRef.current) {
                    setMoving(getCommentPosition(deltaX, deltaY));
                }
            },

            async onEnd(deltaX, deltaY, moved) {
                if (!moved || dragContext !== contextRef.current) {
                    return;
                }

                ignoreClick.current = true;

                window.setTimeout(() => {
                    ignoreClick.current = false;
                }, 0);

                const newPosition = getCommentPosition(deltaX, deltaY);

                pendingRef.current = true;
                setSaving(true);

                try {
                    await dispatch(
                        moveCommentAsync(newPosition)
                    ).unwrap();
                } catch {
                    dispatch(
                        setToast({
                            message: 'Failed to move comment',
                            type: 'error'
                        })
                    );
                } finally {
                    setMoving(null);
                    pendingRef.current = false;
                    setSaving(false);
                }
            }
        });
    }

    return {
        moving,
        setMoving,
        handleDragStart,
        ignoreClick
    };
}