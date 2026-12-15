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
    updateResizePreview,
    type ResizeBounds
} from '../../../functions/resizeSelection';

type ResizeState = {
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

        if (!slide) return;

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

        resizeState.current = {
            startObjects: selectedObjects.map(object => ({ ...object })),
            startBounds: bounds,
            startMouseX: event.clientX,
            startMouseY: event.clientY,
            mouseScaleX: rect.width / container.offsetWidth || 1,
            mouseScaleY: rect.height / container.offsetHeight || 1,
            resizeScaleX: 1,
            resizeScaleY: 1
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

    const handleResizeMouseUp = useCallback(() => {
        const state = resizeState.current;

        if (!state) return;

        resizeState.current = null;

        const { resizeScaleX, resizeScaleY } = state;

        if (resizeScaleX === 1 && resizeScaleY === 1) return;

        dispatch(resizeSelectedObjects({
            selectedIds: state.startObjects.map(object => object.id),
            startBounds: state.startBounds,
            newWidth: state.startBounds.width * resizeScaleX,
            newHeight: state.startBounds.height * resizeScaleY
        }));
    }, [dispatch]);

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