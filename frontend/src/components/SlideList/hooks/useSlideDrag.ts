import { useState, useRef } from 'react';
import type { MouseEvent } from 'react';

import { useDomDrag } from '../../../hooks/useDomDrag';
import { useAppDispatch } from '../../../store/hooks';
import { store } from '../../../store';

import { moveSlide } from '../../../store/slices/presentationSlice';
import { getPresentation } from '../../../store/slices/selectors';

export type SlideDragPosition = {
    slideId: string;
    left: number;
    top: number;
    width: number;
    height: number;
};

function findSlideAt(mouseX: number, mouseY: number) {
    return document.elementFromPoint(mouseX, mouseY)
        ?.closest<HTMLElement>('[data-slide-id]') ?? null;
}

export function useSlideDrag() {
    const dispatch = useAppDispatch();
    const { startDrag } = useDomDrag();

    const [dragPosition, setDragPosition] =
        useState<SlideDragPosition | null>(null);

    const [targetSlideId, setTargetSlideId] =
        useState<string | null>(null);

    const ignoreClick = useRef(false);

    function handleSlideMouseDown(
        event: MouseEvent<HTMLDivElement>,
        slideId: string
    ) {
        if (event.button !== 0) return;

        const presentation = getPresentation(store.getState());

        if (!presentation) return;

        const presentationId = presentation.id;

        ignoreClick.current = false;

        const slideBounds = event.currentTarget.getBoundingClientRect();

        const startX = event.clientX;
        const startY = event.clientY;

        startDrag(event, {
            onMove(deltaX, deltaY) {
                setDragPosition({
                    slideId,
                    left: slideBounds.left + deltaX,
                    top: slideBounds.top + deltaY,
                    width: slideBounds.width,
                    height: slideBounds.height
                });

                const targetSlide = findSlideAt(
                    startX + deltaX,
                    startY + deltaY
                );

                setTargetSlideId(
                    targetSlide?.dataset.slideId ?? null
                );
            },

            onEnd(deltaX, deltaY, moved) {
                const mouseX = startX + deltaX;
                const mouseY = startY + deltaY;

                const targetSlide = findSlideAt(mouseX, mouseY);

                setDragPosition(null);
                setTargetSlideId(null);

                if (!moved) return;

                ignoreClick.current = true;

                window.setTimeout(() => {
                    ignoreClick.current = false;
                }, 0);

                const targetId = targetSlide?.dataset.slideId;

                if (!targetSlide || !targetId || targetId === slideId) {
                    return;
                }

                const currentPresentation =
                    getPresentation(store.getState());

                if (currentPresentation?.id !== presentationId) {
                    return;
                }

                const slides = currentPresentation.slides;

                const sourceIndex = slides.findIndex(
                    slide => slide.id === slideId
                );

                const targetIndex = slides.findIndex(
                    slide => slide.id === targetId
                );

                if (sourceIndex === -1 || targetIndex === -1) {
                    return;
                }

                const targetBounds =
                    targetSlide.getBoundingClientRect();

                const isMobile = window.matchMedia(
                    '(max-width: 640px)'
                ).matches;

                const isAfterTarget = isMobile
                    ? mouseX > targetBounds.left + targetBounds.width / 2
                    : mouseY > targetBounds.top + targetBounds.height / 2;

                let newIndex = targetIndex;

                if (isAfterTarget) {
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
    }

    function shouldIgnoreClick(): boolean {
        if (!ignoreClick.current) return false;

        ignoreClick.current = false;

        return true;
    }

    return {
        handleSlideMouseDown,
        dragPosition,
        targetSlideId,
        shouldIgnoreClick
    };
}