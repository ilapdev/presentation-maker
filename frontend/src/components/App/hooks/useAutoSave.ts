import { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import type { Presentation } from '../../../types/presentation';
import { useAppDispatch } from '../../../store/hooks';
import { setToast } from '../../../store/slices/uiSlice';
import { savePresentationAsync } from '../../../store/slices/serverSlice';
import { logout } from '../../../services/auth';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(presentation: Presentation | null) {
    const dispatch = useAppDispatch();

    const [status, setStatus] = useState<SaveStatus>('saved');

    const timerRef = useRef<number | null>(null);
    const savedRef = useRef<string>(JSON.stringify(presentation));
    const queueRef = useRef<Promise<void>>(Promise.resolve());
    const presentationRef = useRef<Presentation | null>(presentation);

    const save = useCallback((data: Presentation, manual = false) => {
        setStatus('saving');

        queueRef.current = queueRef.current.then(async () => {
            try {
                await dispatch(
                    savePresentationAsync(data)
                ).unwrap();

                savedRef.current = JSON.stringify(data);
                setStatus('saved');

                if (manual) {
                    dispatch(setToast({
                        message: 'Presentation saved',
                        type: 'success'
                    }));
                }
            } catch (err) {
                setStatus('error');

                if (
                    err &&
                    typeof err === 'object' &&
                    (err as { status?: number }).status === 401
                ) {
                    logout();
                    window.location.href = '/login';

                    return;
                }

                dispatch(setToast({
                    message: 'Failed to save presentation',
                    type: 'error'
                }));
            }
        });
    }, [dispatch]);

    const presentationId = presentation?.id ?? null;

    useEffect(() => {
        presentationRef.current = presentation;

        if (presentation) {
            savedRef.current = JSON.stringify(presentation);
        }
     
    }, [presentationId]);

    useEffect(() => {
        if (!presentation) return;

        const current = JSON.stringify(presentation);

        if (current === savedRef.current) {
            return;
        }

        setStatus('idle');

        timerRef.current = window.setTimeout(() => {
            save(presentation);
        }, 2000);

        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
                save(presentationRef.current!, true);
            }
        };
    }, [presentation, save]);

    const triggerSave = useCallback(() => {
        if (!presentation) return;

        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
        }

        save(presentation, true);
    }, [presentation, save]);

    const isDirty = useMemo(
        () =>
            presentation !== null &&
            JSON.stringify(presentation) !== savedRef.current,
        [presentation]
    );

    return {
        status,
        isDirty,
        triggerSave
    };
}

export default useAutoSave;
