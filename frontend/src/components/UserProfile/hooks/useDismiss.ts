import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

type Params = {
    ref: RefObject<HTMLElement | null>;
    onDismiss: () => void;
    active: boolean;
};

export function useDismiss({ ref, onDismiss, active }: Params) {
    const callbackRef = useRef(onDismiss);

    useEffect(() => {
        callbackRef.current = onDismiss;
    }, [onDismiss]);

    useEffect(() => {
        if (!active) return;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                callbackRef.current();
            }
        }

        function onPointerDown(event: PointerEvent) {
            const target = event.target;

            if (
                target instanceof Node &&
                !ref.current?.contains(target)
            ) {
                callbackRef.current();
            }
        }

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('pointerdown', onPointerDown);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('pointerdown', onPointerDown);
        };
    }, [active, ref]);
}
