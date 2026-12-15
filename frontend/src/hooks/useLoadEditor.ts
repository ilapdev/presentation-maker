import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks';
import { setPresentation } from '../store/slices/presentationSlice';
import { clearHistory } from '../store/slices/historySlice';
import { fetchPresentation } from '../store/slices/serverSlice';
import {
    fetchComments,
    clearComments
} from '../store/slices/commentsSlice';
import { setToast } from '../store/slices/uiSlice';

function useLoadEditor() {
    const { id } = useParams<{ id: string }>();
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

        setError('');
        setLoadedId(null);

        dispatch(clearComments());

        const loadPresentation = async () => {
            try {
                const presentation = await dispatch(
                    fetchPresentation(id)
                ).unwrap();

                if (cancelled) return;

                dispatch(setPresentation(presentation));
                dispatch(clearHistory());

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
            dispatch(clearComments());
        };
    }, [id, dispatch, navigate]);

    const loading = loadedId !== id && !error;

    return {
        loading,
        error
    };
}

export default useLoadEditor;