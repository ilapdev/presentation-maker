import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import {
    toSlidePoint,
    draftWidth
} from '../../../domain/geometry';
import type { Position } from '../../../domain/geometry';

type Params = {
    layerRef: RefObject<HTMLDivElement | null>;
    draftRef: RefObject<HTMLDivElement | null>;
    origin: Position;
};

export function useTextDraft({ layerRef, draftRef, origin }: Params) {
    const cursorRef = useRef<Position>(origin);
    const pointRef = useRef<Position>({ x: 0, y: 0 });
    const placedRef = useRef(false);

    const update = useCallback(() => {
        const draft = draftRef.current;
        const rect = layerRef.current?.getBoundingClientRect();

        if (!draft || !rect?.width || !rect.height) return;

        if (!placedRef.current) {
            const visible =
                cursorRef.current.x >= rect.left &&
                cursorRef.current.x <= rect.right &&
                cursorRef.current.y >= rect.top &&
                cursorRef.current.y <= rect.bottom;

            if (!visible) {
                draft.style.visibility = 'hidden';
                return;
            }

            pointRef.current = toSlidePoint(cursorRef.current, rect);
        }

        const { x, y } = pointRef.current;

        draft.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        draft.style.width = `${draftWidth(x)}px`;
        draft.style.visibility = 'visible';
    }, [layerRef, draftRef]);

    const setCursor = useCallback((point: Position) => {
        cursorRef.current = point;
    }, []);

    const place = useCallback(() => {
        if (placedRef.current) return false;

        const rect = layerRef.current?.getBoundingClientRect();
        if (!rect?.width || !rect.height) return false;

        pointRef.current = toSlidePoint(cursorRef.current, rect);
        placedRef.current = true;
        update();

        return true;
    }, [layerRef, update]);

    useEffect(() => {
        const layer = layerRef.current;
        if (!layer) return;

        const onMove = (event: PointerEvent) => {
            if (placedRef.current) return;

            cursorRef.current = { x: event.clientX, y: event.clientY };
            update();
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('resize', update);
        window.addEventListener('scroll', update, true);

        const observer = new ResizeObserver(update);
        observer.observe(layer);

        return () => {
            observer.disconnect();
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('resize', update);
            window.removeEventListener('scroll', update, true);
        };
    }, [layerRef, update]);

    return { pointRef, placedRef, setCursor, place, update };
}