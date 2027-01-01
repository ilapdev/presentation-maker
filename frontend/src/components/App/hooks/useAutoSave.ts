import { useCallback, useSyncExternalStore } from 'react';

import type { Presentation } from '../../../types/presentation';
import { useAppDispatch } from '../../../store/hooks';
import { setToast } from '../../../store/slices/uiSlice';

import {
    subscribeRealtime,
    getRealtimeStatus,
    flushRealtime,
    resolveRealtimeConflict
} from '../../../services/realtime';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(presentation: Presentation | null) {
    const dispatch = useAppDispatch();

    const syncState = useSyncExternalStore(
        subscribeRealtime,
        getRealtimeStatus,
        getRealtimeStatus
    );

    const triggerSave = useCallback(() => {
        void flushRealtime()
            .then(() => {
                dispatch(
                    setToast({
                        message: 'Presentation saved',
                        type: 'success'
                    })
                );
            })
            .catch(() => {
                dispatch(
                    setToast({
                        message: 'Failed to save presentation',
                        type: 'error'
                    })
                );
            });
    }, [dispatch]);

    return {
        status: syncState.status,
        isDirty: presentation !== null && syncState.dirty,
        triggerSave,
        sync: syncState,
        resolveConflict: resolveRealtimeConflict
    };
}

export default useAutoSave;