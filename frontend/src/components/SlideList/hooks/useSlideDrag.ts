import { useState, useRef, useCallback } from 'react';
import { useDomDrag } from '../../../hooks/useDomDrag';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { moveSlide } from '../../../store/slices/presentationSlice';
import { getPresentation } from '../../../store/slices/selectors';

type DragPosition = {
    slideId: string;
    left: number;
    top: number;
    width: number;
    height: number;
};

function findSlideIdAt(mouseX: number, mouseY: number): string | null {
    const target = document.elementFromPoint(mouseX, mouseY)
        ?.closest<HTMLElement>('[data-slide-id]');

    return target?.dataset.slideId ?? null;
}

export function useSlideDrag() {
    const dispatch = useAppDispatch();
    const presentation = useAppSelector(getPresentation);

    const { startDrag } = useDomDrag();

    const [dragPosition, setDragPosition] =
        useState<DragPosition | null>(null);

    const [targetSlideId, setTargetSlideId] =
        useState<string | null>(null);

    const ignoreClick = useRef(false);

    const handleSlideMouseDown = useCallback((
        event: React.MouseEvent<HTMLDivElement>,
        slideId: string
    ) => {

        ignoreClick.current = false;

        if (!presentation) return;

        const element = event.currentTarget;
        const rect = element.getBoundingClientRect();

        const startX = event.clientX;
        const startY = event.clientY;

        startDrag(event, {
            onMove: (deltaX, deltaY) => {
                setDragPosition({
                    slideId,
                    left: rect.left + deltaX,
                    top: rect.top + deltaY,
                    width: rect.width,
                    height: rect.height
                });

                setTargetSlideId(
                    findSlideIdAt(startX + deltaX, startY + deltaY)
                );
            },

            onEnd: (deltaX, deltaY, moved) => {
                setDragPosition(null);
                setTargetSlideId(null);

                if (!moved) return;

                ignoreClick.current = true;

                window.setTimeout(() => {
                    ignoreClick.current = false;
                }, 0);

                const mouseX = startX + deltaX;
                const mouseY = startY + deltaY;

                const targetId = findSlideIdAt(mouseX, mouseY);

                if (!targetId || targetId === slideId) return;

                const targetIndex = presentation.slides.findIndex(
                    slide => slide.id === targetId
                );

                const sourceIndex = presentation.slides.findIndex(
                    slide => slide.id === slideId
                );

                if (targetIndex === -1 || sourceIndex === -1) return;

                const targetRect = document
                    .querySelector<HTMLElement>(
                        `[data-slide-id="${targetId}"]`
                    )
                    ?.getBoundingClientRect();

                let newIndex = targetIndex;

                if (targetRect && mouseY > targetRect.top + targetRect.height / 2) {
                    newIndex++;
                }

                if (sourceIndex < newIndex) {
                    newIndex--;
                }

                if (sourceIndex === newIndex) return;

                dispatch(moveSlide({
                    slideId,
                    newIndex
                }));
            }
        });
    }, [presentation, startDrag, dispatch]);

    const shouldIgnoreClick = useCallback(() => {
        if (!ignoreClick.current) return false;

        ignoreClick.current = false;

        return true;
    }, []);

    return {
        handleSlideMouseDown,
        dragPosition,
        targetSlideId,
        shouldIgnoreClick
    };
}
