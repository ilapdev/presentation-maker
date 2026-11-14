import { useCallback, useRef } from 'react';
import type { Presentation } from '../types/presentation';
import { moveObject } from '../functions/objects';
import { useDomDrag } from './useDomDrag';

type ObjectPosition = {
    id: string;
    x: number;
    y: number
};

export function useObjectDrag(
    presentation: Presentation,
    activeSlideIndex: number,
    selectedObjectId: string[],
    containerRef: React.RefObject<HTMLDivElement | null>,
    onPresentationChange: (presentation: Presentation) => void,
    onSelectionChange: (ids: string[]) => void
) {
    const { startDrag } = useDomDrag();

    const suppressClickRef = useRef(false);

    const shouldIgnoreClick = useCallback(() => {
        if (!suppressClickRef.current) return false;

        suppressClickRef.current = false;
        return true;
    }, []);

    const handleDragMouseDown = useCallback((
        objectId: string,
        event: React.MouseEvent
    ) => {
        event.preventDefault();

        let currentSelected = [...selectedObjectId];

        // Если объект ещё не выделен, добавляю его в выделение
        if (!currentSelected.includes(objectId)) {
            currentSelected = event.shiftKey
                ? [...currentSelected, objectId]
                : [objectId];
        }

        const container = containerRef.current;
        const slide = presentation.slides[activeSlideIndex];

        if (!container || !slide) return;

        const initialObjects: ObjectPosition[] = slide.objects
            .filter((object) => currentSelected.includes(object.id))
            .map((object) => ({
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
                // Выделяю объект при фактическом начале перемещения
                if (!selectionUpdated) {
                    onSelectionChange(currentSelected);
                    selectionUpdated = true;
                }

                const deltaX = mouseDeltaX / scaleX;
                const deltaY = mouseDeltaY / scaleY;

                const elements = container.querySelectorAll<HTMLElement>(
                    '[data-object-id], [data-resize-handle-for]'
                );

                elements.forEach((element) => {
                    const id =
                        element.dataset.objectId ??
                        element.dataset.resizeHandleFor;

                    if (!id || !currentSelected.includes(id)) return;

                    element.style.transform =
                        `translate(${deltaX}px, ${deltaY}px)`;
                });

                // Перемещаю рамку вместе с объектами
                const selectionFrame =
                    container.querySelector<HTMLElement>(
                        '[data-selection-frame]'
                    );

                if (selectionFrame) {
                    selectionFrame.style.transform =
                        `translate(${deltaX}px, ${deltaY}px)`;
                }
            },

            onEnd: (mouseDeltaX, mouseDeltaY, moved) => {
                const deltaX = mouseDeltaX / scaleX;
                const deltaY = mouseDeltaY / scaleY;

                if (moved) {
                    suppressClickRef.current = true;

                    const updatedPresentation = {
                        ...presentation,
                        slides: presentation.slides.map((slide, index) => {
                            if (index !== activeSlideIndex) return slide;

                            let updatedSlide = slide;

                            initialObjects.forEach((object) => {
                                updatedSlide = moveObject(
                                    updatedSlide,
                                    object.id,
                                    object.x + deltaX,
                                    object.y + deltaY
                                );
                            });

                            return updatedSlide;
                        })
                    };

                    onPresentationChange(updatedPresentation);
                }

                const elements = container.querySelectorAll<HTMLElement>(
                    '[data-object-id], [data-resize-handle-for]'
                );

                elements.forEach((element) => {
                    element.style.transform = '';
                });

                const selectionFrame =
                    container.querySelector<HTMLElement>(
                        '[data-selection-frame]'
                    );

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
    }, [
        presentation,
        activeSlideIndex,
        selectedObjectId,
        containerRef,
        onPresentationChange,
        onSelectionChange,
        startDrag
    ]);

    return {
        handleDragMouseDown,
        shouldIgnoreClick
    };
}
