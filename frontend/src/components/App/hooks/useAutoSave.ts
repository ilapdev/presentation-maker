import { useCallback, useEffect, useRef, useState } from 'react';
import type { Presentation } from '../../../types/presentation';
import { useAppDispatch } from '../../../store/hooks';
import { setToast } from '../../../store/slices/uiSlice';
import { savePresentationAsync } from '../../../store/slices/serverSlice';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(presentation: Presentation | null) {
    const dispatch = useAppDispatch();

    const [status, setStatus] = useState<SaveStatus>('saved');
    const [savedSnapshot, setSavedSnapshot] = useState(
        JSON.stringify(presentation)
    );

    const timerRef = useRef<number | null>(null);
    const queueRef = useRef<Promise<void>>(Promise.resolve());
    const latestRef = useRef(presentation);
    const mountedRef = useRef(false);

    useEffect(() => {
        latestRef.current = presentation;
    }, [presentation]);

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    const save = useCallback((data: Presentation, manual = false) => {
        const snapshot = JSON.stringify(data);

        if (mountedRef.current) {
            setStatus('saving');
        }

        queueRef.current = queueRef.current.then(async () => {
            try {
                await dispatch(
                    savePresentationAsync(data)
                ).unwrap();

                if (
                    !mountedRef.current ||
                    latestRef.current?.id !== data.id
                ) {
                    return;
                }

                setSavedSnapshot(snapshot);

                setStatus(
                    JSON.stringify(latestRef.current) === snapshot
                        ? 'saved'
                        : 'idle'
                );

                if (manual) {
                    dispatch(setToast({
                        id: Date.now(),
                        message: 'Presentation saved',
                        type: 'success'
                    }));
                }
            } catch {
                if (
                    !mountedRef.current ||
                    latestRef.current?.id !== data.id
                ) {
                    return;
                }

                setStatus('error');

                dispatch(setToast({
                    id: Date.now(),
                    message: 'Failed to save presentation',
                    type: 'error'
                }));
            }
        });
    }, [dispatch]);

    const presentationId = presentation?.id ?? null;

    useEffect(() => {
        const initial = latestRef.current;
        let current = initial;

        const previousTimer = window.setInterval(() => {
            current = latestRef.current;
        }, 100);

        setSavedSnapshot(JSON.stringify(initial));
        setStatus('saved');

        return () => {
            window.clearInterval(previousTimer);

            if (
                current &&
                current.id === presentationId &&
                current !== initial
            ) {
                save(current);
            }
        };
    }, [presentationId, save]);

    useEffect(() => {
        if (
            !presentation ||
            JSON.stringify(presentation) === savedSnapshot
        ) {
            return;
        }

        setStatus('idle');

        timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            save(presentation);
        }, 2000);

        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
                timerRef.current = null;
            }
        };
    }, [presentation, savedSnapshot, save]);

    const triggerSave = useCallback(() => {
        if (!presentation) return;

        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        save(presentation, true);
    }, [presentation, save]);

    const isDirty =
        presentation !== null &&
        JSON.stringify(presentation) !== savedSnapshot;

    return {
        status,
        isDirty,
        triggerSave
    };
}

export default useAutoSave;