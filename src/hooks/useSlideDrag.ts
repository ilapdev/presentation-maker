import { useState, useRef, useCallback } from 'react';
import { useDomDrag } from './useDomDrag';
import type { Presentation } from '../types/presentation';
import { useAppDispatch } from '../store/hooks';
import { moveSlide } from '../store/slices/presentationSlice';

type SlideDragProps = {
    presentation: Presentation;
    activeSlideIndex: number;
    onActiveSlideChange: (index: number) => void;
};

type DragPosition = {
    slideId: string;
    left: number;
    top: number;
    width: number;
    height: number;
};

export function useSlideDrag({
    presentation,
    activeSlideIndex,
    onActiveSlideChange
}: SlideDragProps) {
    const dispatch = useAppDispatch();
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
        const element = event.currentTarget;
        const rect = element.getBoundingClientRect();

        const startX = event.clientX;
        const startY = event.clientY;

        const activeSlideId = presentation.slides[activeSlideIndex]?.id;

        startDrag(event, {
            onMove: (deltaX, deltaY) => {
                const mouseX = startX + deltaX;
                const mouseY = startY + deltaY;

                setDragPosition({
                    slideId,
                    left: rect.left + deltaX,
                    top: rect.top + deltaY,
                    width: rect.width,
                    height: rect.height
                });

                const target = document.elementFromPoint(mouseX, mouseY)
                    ?.closest<HTMLElement>('[data-slide-id]');

                setTargetSlideId(target?.dataset.slideId ?? null);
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

                const target = document.elementFromPoint(mouseX, mouseY)
                    ?.closest<HTMLElement>('[data-slide-id]');

                const targetId = target?.dataset.slideId;

                if (!targetId || targetId === slideId) return;

                const targetIndex = presentation.slides.findIndex(
                    slide => slide.id === targetId
                );

                const sourceIndex = presentation.slides.findIndex(
                    slide => slide.id === slideId
                );

                if (targetIndex === -1 || sourceIndex === -1) return;

                const targetRect = target!.getBoundingClientRect();

                let newIndex = targetIndex;

                if (mouseY > targetRect.top + targetRect.height / 2) {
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

                if (activeSlideId) {
                    const reorderedSlides = [...presentation.slides];
                    const [movedSlide] = reorderedSlides.splice(sourceIndex, 1);

                    if (movedSlide) {
                        reorderedSlides.splice(newIndex, 0, movedSlide);
                    }

                    const newActiveIndex = reorderedSlides.findIndex(
                        slide => slide.id === activeSlideId
                    );

                    if (newActiveIndex !== -1) {
                        onActiveSlideChange(newActiveIndex);
                    }
                }
            }
        });
    }, [
        presentation,
        activeSlideIndex,
        startDrag,
        dispatch,
        onActiveSlideChange
    ]);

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
