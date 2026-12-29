import { useRef, useState, type MouseEvent, type RefObject } from 'react';
import { useDomDrag } from '../../../hooks/useDomDrag';
import type { CommentMove } from '../../../services/comments';
import { useAppDispatch } from '../../../store/hooks';
import { moveCommentAsync } from '../../../store/slices/commentsSlice';
import { setToast } from '../../../store/slices/uiSlice';

type Options = {
    layerRef: RefObject<HTMLDivElement | null>;
    contextRef: RefObject<number>;
    pendingRef: RefObject<boolean>;
    setSaving: (value: boolean) => void;
};

export function useCommentDrag({ layerRef, contextRef, pendingRef, setSaving }: Options) {
    const dispatch = useAppDispatch();
    const { startDrag } = useDomDrag();
    const [moving, setMoving] = useState<CommentMove | null>(null);
    const ignoreClick = useRef(false);

    function handleDragStart(event: MouseEvent<HTMLButtonElement>, pin: CommentMove) {
        const layer = layerRef.current;

        if (!layer || event.button !== 0 || pendingRef.current) return;

        const rect = layer.getBoundingClientRect();
        if (!rect.width || !rect.height || !layer.offsetWidth || !layer.offsetHeight) return;

        const context = contextRef.current;
        const maxX = Math.max(0, 1 - 34 / layer.offsetWidth);
        const minY = Math.min(1, 34 / layer.offsetHeight);

        function positionAt(dx: number, dy: number) {
            return {
                id: pin.id,
                x: Math.max(0, Math.min(maxX, pin.x + dx / rect.width)),
                y: Math.max(minY, Math.min(1, pin.y + dy / rect.height))
            };
        }

        startDrag(event, {
            onMove(dx, dy) {
                if (context === contextRef.current) {
                    setMoving(positionAt(dx, dy));
                }
            },
            async onEnd(dx, dy, moved) {
                if (!moved || context !== contextRef.current) return;

                ignoreClick.current = true;
                window.setTimeout(() => {
                    ignoreClick.current = false;
                }, 0);

                const next = positionAt(dx, dy);
                pendingRef.current = true;
                setSaving(true);

                try {
                    await dispatch(moveCommentAsync(next)).unwrap();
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

    return { moving, setMoving, handleDragStart, ignoreClick };
}
