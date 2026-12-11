import { useEffect, useRef, useCallback, useState } from 'react';
import type { Presentation } from '../types/presentation';
import { useAppDispatch } from '../store/hooks';
import { setToast } from '../store/slices/uiSlice';
import { savePresentationAsync } from '../store/slices/serverSlice';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(presentation: Presentation | null) {
    const dispatch = useAppDispatch();

    const [status, setStatus] = useState<SaveStatus>('saved');

    const timerRef = useRef<number | null>(null);
    const savedRef = useRef<string>(JSON.stringify(presentation));
    const queueRef = useRef<Promise<void>>(Promise.resolve());
    const versionRef = useRef(0);

    const save = useCallback((data: Presentation, manual = false) => {
        const version = ++versionRef.current;

        setStatus('saving');

        queueRef.current = queueRef.current.then(async () => {
            try {
                await dispatch(
                    savePresentationAsync(data)
                ).unwrap();

                savedRef.current = JSON.stringify(data);

                if (version === versionRef.current) {
                    setStatus('saved');

                    if (manual) {
                        dispatch(setToast({
                            message: 'Presentation saved',
                            type: 'success'
                        }));
                    }
                }
            } catch {
                if (version === versionRef.current) {
                    setStatus('error');

                    dispatch(setToast({
                        message: 'Failed to save presentation',
                        type: 'error'
                    }));
                }
            }
        });
    }, [dispatch]);

    useEffect(() => {
        if (!presentation) return;

        const current = JSON.stringify(presentation);

        if (current === savedRef.current && status !== 'saving') {
            return;
        }

        versionRef.current++;

        setStatus('idle');

        timerRef.current = window.setTimeout(() => {
            save(presentation);
        }, 2000);

        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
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

    const isDirty =
        presentation !== null &&
        JSON.stringify(presentation) !== savedRef.current;

    return {
        status,
        isDirty,
        triggerSave
    };
}

export default useAutoSave;