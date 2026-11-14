import { useEffect, useRef, useCallback } from 'react';
import type { SlideObject } from '../types/objects';
import type { Slide } from '../types/slide';
import type { Presentation } from '../types/presentation';
import { dispatch } from '../editor';
import getSelectionBounds from '../functions/getSelectionBounds';
import {
    calculateResize,
    resizeObjectByScale,
    updateResizePreview,
    type ResizeBounds
} from '../functions/resizeSelection';

type ResizeState = {
    slideIndex: number;
    startObjects: SlideObject[];
    startBounds: ResizeBounds;
    startMouseX: number;
    startMouseY: number;
    mouseScaleX: number;
    mouseScaleY: number;
    resizeScaleX: number;
    resizeScaleY: number;
};

export function useObjectResize(
    slide: Slide,
    activeSlideIndex: number,
    selectedObjectId: string[],
    containerRef: React.RefObject<HTMLDivElement | null>,
    onPresentationChange: (presentation: Presentation) => void
) {
    const resizeState = useRef<ResizeState | null>(null);

    // Начало изменения размера
    const handleResizeMouseDown = useCallback((
        event: React.MouseEvent<HTMLDivElement>
    ) => {
        event.preventDefault();
        event.stopPropagation();

        const selectedObjects = slide.objects.filter((object) =>
            selectedObjectId.includes(object.id)
        );

        const bounds = getSelectionBounds(
            slide.objects,
            selectedObjectId
        );

        if (!bounds || bounds.width === 0 || bounds.height === 0) return;

        const container = containerRef.current;

        if (!container) return;

        const rect = container.getBoundingClientRect();

        resizeState.current = {
            slideIndex: activeSlideIndex,
            startObjects: selectedObjects.map((object) => ({ ...object })),
            startBounds: bounds,
            startMouseX: event.clientX,
            startMouseY: event.clientY,
            mouseScaleX: rect.width / container.offsetWidth || 1,
            mouseScaleY: rect.height / container.offsetHeight || 1,
            resizeScaleX: 1,
            resizeScaleY: 1
        };
    }, [slide, activeSlideIndex, selectedObjectId, containerRef]);

    // Изменение размера при движении мыши
    const handleResizeMouseMove = useCallback((event: MouseEvent) => {
        const state = resizeState.current;
        const container = containerRef.current;

        if (!state || !container) return;

        const deltaX =
            (event.clientX - state.startMouseX) / state.mouseScaleX;

        const deltaY =
            (event.clientY - state.startMouseY) / state.mouseScaleY;

        const result = calculateResize(
            state.startBounds,
            deltaX,
            deltaY
        );

        state.resizeScaleX = result.scaleX;
        state.resizeScaleY = result.scaleY;

        updateResizePreview(
            container,
            state.startObjects,
            state.startBounds,
            result
        );
    }, [containerRef]);

    // Сохранение результата после отпускания мыши
    const handleResizeMouseUp = useCallback(() => {
        const state = resizeState.current;

        if (!state) return;

        resizeState.current = null;

        const { resizeScaleX, resizeScaleY } = state;

        if (resizeScaleX === 1 && resizeScaleY === 1) return;

        const updatedPresentation = dispatch((model) => ({
            ...model,
            slides: model.slides.map((slide, index) => {
                if (index !== state.slideIndex) return slide;

                return {
                    ...slide,
                    objects: slide.objects.map((object) => {
                        const original = state.startObjects.find(
                            (item) => item.id === object.id
                        );

                        if (!original) return object;

                        return resizeObjectByScale(
                            original,
                            state.startBounds,
                            resizeScaleX,
                            resizeScaleY
                        );
                    })
                };
            })
        }));

        if (updatedPresentation) {
            onPresentationChange(updatedPresentation);
        }
    }, [onPresentationChange]);

    // Подключение событий мыши
    useEffect(() => {
        document.addEventListener('mousemove', handleResizeMouseMove);
        document.addEventListener('mouseup', handleResizeMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleResizeMouseMove);
            document.removeEventListener('mouseup', handleResizeMouseUp);
        };
    }, [handleResizeMouseMove, handleResizeMouseUp]);

    return {
        handleResizeMouseDown
    };
}