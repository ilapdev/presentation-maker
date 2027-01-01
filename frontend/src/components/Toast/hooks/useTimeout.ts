import { useEffect, useRef } from 'react';

export function useTimeout(
    callback: () => void,
    delay: number | null,
    isPaused = false
) {
    const callbackRef = useRef(callback);
    const remainingTimeRef = useRef(delay ?? 0);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        remainingTimeRef.current = delay ?? 0;
    }, [delay]);

    useEffect(() => {
        if (delay === null || isPaused) return;

        const startedAt = Date.now();

        const timeoutId = window.setTimeout(() => {
            callbackRef.current();
        }, remainingTimeRef.current);

        return () => {
            window.clearTimeout(timeoutId);

            const elapsedTime = Date.now() - startedAt;

            remainingTimeRef.current = Math.max(
                0,
                remainingTimeRef.current - elapsedTime
            );
        };
    }, [delay, isPaused]);
}