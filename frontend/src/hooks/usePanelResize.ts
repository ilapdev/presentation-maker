import { useState, useRef } from 'react';
import type { PointerEvent } from 'react';

type PanelSide = 'left' | 'right';

function usePanelResize(
    initialWidth: number,
    minWidth: number,
    maxWidth: number,
    side: PanelSide
) {
    const [width, setWidth] = useState(initialWidth);
    const [isResizing, setIsResizing] = useState(false);

    const startX = useRef(0);
    const startWidth = useRef(initialWidth);
    const resizing = useRef(false);

    const handlePointerDown = (
        event: PointerEvent<HTMLDivElement>
    ) => {
        if (event.button !== 0) return;

        event.preventDefault();

        startX.current = event.clientX;
        startWidth.current = width;
        resizing.current = true;

        setIsResizing(true);

        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (
        event: PointerEvent<HTMLDivElement>
    ) => {
        if (!resizing.current) return;

        const difference = event.clientX - startX.current;

        const newWidth = side === 'left'
            ? startWidth.current + difference
            : startWidth.current - difference;

        setWidth(
            Math.min(maxWidth, Math.max(minWidth, newWidth))
        );
    };

    const handlePointerUp = () => {
        resizing.current = false;
        setIsResizing(false);
    };

    return {
        width,
        isResizing,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp
    };
}

export default usePanelResize;