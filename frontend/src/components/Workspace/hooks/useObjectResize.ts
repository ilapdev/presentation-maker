import { useEffect, useRef, useCallback } from 'react';
import type { SlideObject } from '../../../types/objects';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { resizeSelectedObjects } from '../../../store/slices/presentationSlice';
import {
    getActiveSlide,
    getSelectedObjectIds
} from '../../../store/slices/selectors';
import getSelectionBounds from '../../../functions/getSelectionBounds';
import {
    calculateResize,
    fitTextHeight,
    updateResizePreview,
    type ResizeResult,
    type ResizeBounds
} from '../../../functions/resizeSelection';

type ResizeState = {
    direction: string;
    startObjects: SlideObject[];
    startBounds: ResizeBounds;
    savedBounds: ResizeBounds;
    startMouseX: number;
    startMouseY: number;
    mouseScaleX: number;
    mouseScaleY: number;
    result: ResizeResult | null;
};

export function useObjectResize(
    containerRef: React.RefObject<HTMLDivElement | null>
) {
    const dispatch = useAppDispatch();

    const slide = useAppSelector(getActiveSlide);
    const selectedObjectId = useAppSelector(getSelectedObjectIds);

    const resizeState = useRef<ResizeState | null>(null);

    const handleResizeMouseDown = useCallback((
        event: React.MouseEvent<HTMLDivElement>
    ) => {
        event.preventDefault();
        event.stopPropagation();

        if (!slide || event.button !== 0) return;

        const selectedObjects = slide.objects.filter(object =>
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
        const frame = container.querySelector<HTMLElement>('[data-selection-frame]');
        const savedBounds = { ...bounds };
        const single = selectedObjects[0];
        if (frame && selectedObjects.length === 1 && single?.type === 'text') {
            const visibleHeight = Math.max(bounds.height, parseFloat(frame.style.height));
            bounds.height = visibleHeight;
            selectedObjects[0] = { ...single, height: visibleHeight };
        }

        if (frame) frame.dataset.resizing = 'true';

        resizeState.current = {
            direction: event.currentTarget.dataset.direction ?? 'se',
            startObjects: selectedObjects.map(object => ({ ...object })),
            startBounds: bounds,
            savedBounds,
            startMouseX: event.clientX,
            startMouseY: event.clientY,
            mouseScaleX: rect.width / container.offsetWidth || 1,
            mouseScaleY: rect.height / container.offsetHeight || 1,
            result: null
        };
    }, [slide, selectedObjectId, containerRef]);

    const handleResizeMouseMove = useCallback((event: MouseEvent) => {
        const state = resizeState.current;
        const container = containerRef.current;

        if (!state || !container) return;

        const deltaX =
            (event.clientX - state.startMouseX) / state.mouseScaleX;

        const deltaY =
            (event.clientY - state.startMouseY) / state.mouseScaleY;

        const image = state.startObjects.length === 1 &&
            state.startObjects[0]?.type === 'image';

        const proposed = calculateResize(
            state.startBounds,
            deltaX,
            deltaY,
            state.direction,
            image ? !event.shiftKey : event.shiftKey
        );

        const result = fitTextHeight(
            container, state.startObjects, state.startBounds, proposed, state.direction
        );

        state.result = result;

        updateResizePreview(
            container,
            state.startObjects,
            state.startBounds,
            result
        );
    }, [containerRef]);

    const handleResizeMouseUp = useCallback(() => {
        const state = resizeState.current;

        if (!state) return;

        resizeState.current = null;
        const frame = containerRef.current?.querySelector<HTMLElement>('[data-selection-frame]');
        if (frame) delete frame.dataset.resizing;

        const { result } = state;

        if (!result || (result.scaleX === 1 && result.scaleY === 1)) return;

        dispatch(resizeSelectedObjects({
            selectedIds: state.startObjects.map(object => object.id),
            startBounds: state.savedBounds,
            newX: result.x,
            newY: result.y,
            newWidth: result.width,
            newHeight: result.height
        }));
    }, [dispatch, containerRef]);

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