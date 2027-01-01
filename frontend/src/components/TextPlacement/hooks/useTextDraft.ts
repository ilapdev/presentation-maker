import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';

import {
    toSlidePoint,
    draftWidth
} from '../../../domain/geometry';

import type { Position } from '../../../domain/geometry';

type UseTextDraftOptions = {
    layerRef: RefObject<HTMLDivElement | null>;
    draftRef: RefObject<HTMLDivElement | null>;
    origin: Position;
};

export function useTextDraft({
    layerRef,
    draftRef,
    origin
}: UseTextDraftOptions) {
    const cursorPositionRef = useRef<Position>(origin);
    const draftPositionRef = useRef<Position>({ x: 0, y: 0 });
    const isPlacedRef = useRef(false);

    const updateDraftPosition = useCallback(() => {
        const draft = draftRef.current;
        const layer = layerRef.current;

        if (!draft || !layer) return;

        const layerRect = layer.getBoundingClientRect();

        if (!layerRect.width || !layerRect.height) {
            draft.style.visibility = 'hidden';
            return;
        }

        if (!isPlacedRef.current) {
            const cursorPosition = cursorPositionRef.current;

            const isCursorInside =
                cursorPosition.x >= layerRect.left &&
                cursorPosition.x <= layerRect.right &&
                cursorPosition.y >= layerRect.top &&
                cursorPosition.y <= layerRect.bottom;

            if (!isCursorInside) {
                draft.style.visibility = 'hidden';
                return;
            }

            draftPositionRef.current = toSlidePoint(
                cursorPosition,
                layerRect
            );
        }

        const { x, y } = draftPositionRef.current;

        draft.style.transform = `translate(${x}px, ${y}px)`;
        draft.style.width = `${draftWidth(x)}px`;
        draft.style.visibility = 'visible';
    }, [layerRef, draftRef]);

    function setCursorPosition(position: Position) {
        cursorPositionRef.current = position;
    }

    function placeDraft(): boolean {
        if (isPlacedRef.current) return false;

        const layerRect = layerRef.current?.getBoundingClientRect();

        if (!layerRect?.width || !layerRect.height) return false;

        draftPositionRef.current = toSlidePoint(
            cursorPositionRef.current,
            layerRect
        );

        isPlacedRef.current = true;
        updateDraftPosition();

        return true;
    }

    useEffect(() => {
        const layer = layerRef.current;

        if (!layer) return;

        function handlePointerMove(event: PointerEvent) {
            if (isPlacedRef.current) return;

            cursorPositionRef.current = {
                x: event.clientX,
                y: event.clientY
            };

            updateDraftPosition();
        }

        const resizeObserver = new ResizeObserver(
            updateDraftPosition
        );

        resizeObserver.observe(layer);

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('resize', updateDraftPosition);
        window.addEventListener('scroll', updateDraftPosition, true);

        updateDraftPosition();

        return () => {
            resizeObserver.disconnect();

            window.removeEventListener(
                'pointermove',
                handlePointerMove
            );

            window.removeEventListener(
                'resize',
                updateDraftPosition
            );

            window.removeEventListener(
                'scroll',
                updateDraftPosition,
                true
            );
        };
    }, [layerRef, updateDraftPosition]);

    return {
        draftPositionRef,
        isPlacedRef,
        setCursorPosition,
        placeDraft
    };
}