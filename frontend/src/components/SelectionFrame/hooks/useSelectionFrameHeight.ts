import { useLayoutEffect, useRef } from 'react';

type SelectionFrameHeightOptions = {
    selectedIds?: string[];
    y: number;
    height: number;
};

export function useSelectionFrameHeight({
    selectedIds,
    y,
    height
}: SelectionFrameHeightOptions) {
    const frameRef = useRef<HTMLDivElement>(null);

    const geometryRef = useRef({ y, height });
    const selectedIdsRef = useRef(selectedIds);

    useLayoutEffect(() => {
        geometryRef.current = { y, height };
        selectedIdsRef.current = selectedIds;
    }, [y, height, selectedIds]);

    const selectedIdsKey = selectedIds?.join('|') ?? '';

    useLayoutEffect(() => {
        const frame = frameRef.current;
        const container = frame?.parentElement;
        const objectIds = selectedIdsRef.current;

        if (!frame || !container || !objectIds?.length) {
            return;
        }

        const textElements = Array.from(
            container.querySelectorAll<HTMLElement>('[data-text-object]')
        ).filter(element =>
            objectIds.includes(element.dataset.objectId ?? '')
        );

        if (textElements.length === 0) {
            return;
        }

        function updateFrameHeight() {
            if (!frame || frame.dataset.resizing) {
                return;
            }

            const {
                y: frameY,
                height: frameHeight
            } = geometryRef.current;

            let bottom = frameY + frameHeight;

            for (const element of textElements) {
                const elementTop = parseFloat(element.style.top);

                if (Number.isNaN(elementTop)) {
                    continue;
                }

                bottom = Math.max(
                    bottom,
                    elementTop + element.offsetHeight
                );
            }

            frame.style.height = `${bottom - frameY}px`;
        }

        updateFrameHeight();

        const resizeObserver = new ResizeObserver(updateFrameHeight);

        textElements.forEach(element => {
            resizeObserver.observe(element);
        });

        return () => {
            resizeObserver.disconnect();
        };
    }, [selectedIdsKey]);

    return frameRef;
}