import { useCallback, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
    moveObjects,
    clearSelection,
    toggleSelectObject
} from '../../../store/slices/presentationSlice';
import { getActiveSlide, getSelectedObjectIds } from '../../../store/slices/selectors';
import { useDomDrag } from '../../../hooks/useDomDrag';

type ObjectPosition = {
    id: string;
    x: number;
    y: number;
};

export function useObjectDrag(containerRef: React.RefObject<HTMLDivElement | null>) {
    const dispatch = useAppDispatch();

    const slide = useAppSelector(getActiveSlide);
    const selectedObjectIds = useAppSelector(getSelectedObjectIds);

    const { startDrag } = useDomDrag();

    const suppressClickRef = useRef(false);

    const shouldIgnoreClick = useCallback(() => {
        if (!suppressClickRef.current) return false;

        suppressClickRef.current = false;

        return true;
    }, []);

    const handleDragMouseDown = useCallback(
        (objectId: string, event: React.MouseEvent) => {
            event.preventDefault();

            const container = containerRef.current;

            if (!container || !slide) return;

            let currentSelected = [...selectedObjectIds];

            if (!currentSelected.includes(objectId)) {
                currentSelected = event.shiftKey ? [...currentSelected, objectId] : [objectId];
            }

            const initialObjects: ObjectPosition[] = slide.objects
                .filter(object => currentSelected.includes(object.id))
                .map(object => ({
                    id: object.id,
                    x: object.x,
                    y: object.y
                }));

            if (initialObjects.length === 0) return;

            const rect = container.getBoundingClientRect();

            const scaleX = rect.width / container.offsetWidth || 1;
            const scaleY = rect.height / container.offsetHeight || 1;

            let selectionUpdated = false;

            startDrag(event, {
                onMove: (mouseDeltaX, mouseDeltaY) => {
                    if (!selectionUpdated) {
                        dispatch(clearSelection());

                        currentSelected.forEach(id => {
                            dispatch(toggleSelectObject(id));
                        });

                        selectionUpdated = true;
                    }

                    const deltaX = mouseDeltaX / scaleX;
                    const deltaY = mouseDeltaY / scaleY;

                    const elements = container.querySelectorAll<HTMLElement>(
                        '[data-object-id], [data-resize-handle-for]'
                    );

                    elements.forEach(element => {
                        const id = element.dataset.objectId ?? element.dataset.resizeHandleFor;

                        if (!id || !currentSelected.includes(id)) return;

                        element.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
                    });

                    const selectionFrame =
                        container.querySelector<HTMLElement>('[data-selection-frame]');

                    if (selectionFrame) {
                        selectionFrame.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
                    }
                },

                onEnd: (mouseDeltaX, mouseDeltaY, moved) => {
                    const deltaX = mouseDeltaX / scaleX;
                    const deltaY = mouseDeltaY / scaleY;

                    if (moved) {
                        suppressClickRef.current = true;

                        dispatch(
                            moveObjects({
                                slideId: slide.id,
                                positions: initialObjects.map(object => ({
                                    id: object.id,
                                    x: object.x + deltaX,
                                    y: object.y + deltaY
                                }))
                            })
                        );
                    }

                    const elements = container.querySelectorAll<HTMLElement>(
                        '[data-object-id], [data-resize-handle-for]'
                    );

                    elements.forEach(element => {
                        element.style.transform = '';
                    });

                    const selectionFrame =
                        container.querySelector<HTMLElement>('[data-selection-frame]');

                    if (selectionFrame) {
                        selectionFrame.style.transform = '';
                    }

                    if (moved) {
                        window.setTimeout(() => {
                            suppressClickRef.current = false;
                        }, 0);
                    }
                }
            });
        },
        [slide, selectedObjectIds, containerRef, startDrag, dispatch]
    );

    return {
        handleDragMouseDown,
        shouldIgnoreClick
    };
}
