import { accessRequest } from '../services/access';
import { useEffect, useState } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks';
import { setPresentation } from '../store/slices/presentationSlice';
import { clearHistory } from '../store/slices/historySlice';
import { fetchPresentation } from '../store/slices/serverSlice';
import {
    fetchComments,
    clearComments
} from '../store/slices/commentsSlice';
import { setToast } from '../store/slices/uiSlice';
import { startRealtime } from '../services/realtime';

function useLoadEditor() {
    const { id } = useParams<{ id: string }>();
    const viewing = useLocation().pathname.startsWith('/view/');
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const [loadedId, setLoadedId] = useState<string | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!id) {
            navigate('/', { replace: true });
            return;
        }

        let cancelled = false;
        let stopRealtime: (() => void) | undefined;

        setError('');
        setLoadedId(null);

        dispatch(clearComments());

        const loadPresentation = async () => {
            try {
                const access = await accessRequest(id);
                if (cancelled) return;
                if (!viewing && access.role === 'viewer') {
                    navigate('/view/' + encodeURIComponent(id), { replace: true });
                    return;
                }

                const presentation = await dispatch(
                    fetchPresentation(id)
                ).unwrap();

                if (cancelled) return;

                dispatch(setPresentation(presentation));
                dispatch(clearHistory());

                stopRealtime = startRealtime(
                    id,
                    viewing,
                    () => {
                        if (!cancelled) {
                            setError('Доступ к презентации отсутствует или истёк');
                        }
                    },
                    () => {
                        if (!cancelled) {
                            navigate(
                                '/view/' + encodeURIComponent(id),
                                { replace: true }
                            );
                        }
                    }
                );

                if (viewing) {
                    setLoadedId(id);
                    return;
                }

                try {
                    await dispatch(fetchComments(id)).unwrap();
                } catch {
                    if (cancelled) return;

                    dispatch(setToast({
                        message: 'Failed to load comments',
                        type: 'error'
                    }));
                }

                if (cancelled) return;

                setLoadedId(id);
            } catch {
                if (cancelled) return;

                setError('Не удалось загрузить презентацию');
            }
        };

        loadPresentation();

        return () => {
            cancelled = true;
            stopRealtime?.();
            dispatch(clearComments());
        };
    }, [id, dispatch, navigate, viewing]);

    const loading = loadedId !== id && !error;

    return {
        loading,
        error
    };
}

export default useLoadEditor;