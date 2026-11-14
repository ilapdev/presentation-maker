import { useCallback, useEffect, useRef } from 'react';

type DragCallbacks = {
    onMove: (deltaX: number, deltaY: number) => void;
    onEnd: (deltaX: number, deltaY: number, moved: boolean) => void;
};

type DragState = {
    startMouseX: number;
    startMouseY: number;
    deltaX: number;
    deltaY: number;
    moved: boolean;
    callbacks: DragCallbacks;
};

export function useDomDrag() {
    const dragState = useRef<DragState | null>(null);

    const startDrag = useCallback((
        event: React.MouseEvent,
        callbacks: DragCallbacks
    ) => {
        event.preventDefault();

        dragState.current = {
            startMouseX: event.clientX,
            startMouseY: event.clientY,
            deltaX: 0,
            deltaY: 0,
            moved: false,
            callbacks
        };
    }, []);

    useEffect(() => {
        const handleMouseMove = (event: MouseEvent) => {
            const state = dragState.current;

            if (!state) return;

            const deltaX = event.clientX - state.startMouseX;
            const deltaY = event.clientY - state.startMouseY;

            state.deltaX = deltaX;
            state.deltaY = deltaY;

            if (
                !state.moved &&
                Math.abs(deltaX) < 2 &&
                Math.abs(deltaY) < 2
            ) {
                return;
            }

            state.moved = true;

            state.callbacks.onMove(deltaX, deltaY);
        };

        const handleMouseUp = () => {
            const state = dragState.current;

            if (!state) return;

            dragState.current = null;

            state.callbacks.onEnd(
                state.deltaX,
                state.deltaY,
                state.moved
            );
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    return { startDrag };
}
