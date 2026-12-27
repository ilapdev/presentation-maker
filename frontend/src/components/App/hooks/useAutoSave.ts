import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Presentation } from '../../../types/presentation';
import { useAppDispatch } from '../../../store/hooks';
import { setToast } from '../../../store/slices/uiSlice';
import { savePresentationAsync } from '../../../store/slices/serverSlice';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(presentation: Presentation | null) {
    const dispatch = useAppDispatch();

    const [status, setStatus] = useState<SaveStatus>('saved');
    const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(presentation));

    const timerRef = useRef<number | null>(null);
    const lastSubmitted = useRef(presentation);
    const latestRef = useRef(presentation);
    const mountedRef = useRef(false);

    useLayoutEffect(() => {
        latestRef.current = presentation;
    }, [presentation]);

    useLayoutEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    const save = useCallback(
        async (data: Presentation, manual = false) => {
            const snapshot = JSON.stringify(data);

            if (mountedRef.current && latestRef.current?.id === data.id) {
                setStatus('saving');
            }

            lastSubmitted.current = data;
            try {
                await dispatch(savePresentationAsync(data)).unwrap();

                if (
                    !mountedRef.current ||
                    latestRef.current?.id !== data.id ||
                    lastSubmitted.current !== data
                ) {
                    return;
                }

                setSavedSnapshot(snapshot);

                setStatus(JSON.stringify(latestRef.current) === snapshot ? 'saved' : 'idle');

                if (manual) {
                    dispatch(
                        setToast({
                            message: 'Presentation saved',
                            type: 'success'
                        })
                    );
                }
            } catch {
                if (
                    !mountedRef.current ||
                    latestRef.current?.id !== data.id ||
                    lastSubmitted.current !== data
                ) {
                    return;
                }

                lastSubmitted.current = null;
                setStatus('error');

                dispatch(
                    setToast({
                        message: 'Failed to save presentation',
                        type: 'error'
                    })
                );
            }
        },
        [dispatch]
    );

    const presentationId = presentation?.id ?? null;

    useLayoutEffect(() => {
        lastSubmitted.current = latestRef.current;
        setSavedSnapshot(JSON.stringify(latestRef.current));
        setStatus('saved');

        return () => {
            const latest = latestRef.current;
            if (latest && latest.id === presentationId && latest !== lastSubmitted.current) {
                void save(latest);
            }
        };
    }, [presentationId, save]);

    useEffect(() => {
        if (!presentation) return;
        if (presentation === lastSubmitted.current) {
            if (JSON.stringify(presentation) === savedSnapshot) setStatus('saved');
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
    }, [presentation, savedSnapshot, save]);

    const isDirty = presentation !== null && JSON.stringify(presentation) !== savedSnapshot;

    return {
        status,
        isDirty,
        triggerSave
    };
}

export default useAutoSave;
