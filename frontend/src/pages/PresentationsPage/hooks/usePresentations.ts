import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../../store/hooks';
import { createPresentation } from '../../../functions/presentation';
import type { PresentationListItem } from '../../../services/presentation';
import { setToast } from '../../../store/slices/uiSlice';
import {
    fetchPresentations,
    createPresentationAsync,
    removePresentationAsync
} from '../../../store/slices/serverSlice';

function usePresentations() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const [presentations, setPresentations] = useState<PresentationListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState('');

    const loadPresentations = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const data = await dispatch(
                fetchPresentations()
            ).unwrap();

            setPresentations(data);
        } catch {
            setError('Failed to load presentations');

            dispatch(setToast({
                message: 'Failed to load presentations',
                type: 'error'
            }));
        } finally {
            setLoading(false);
        }
    }, [dispatch]);

    useEffect(() => {
        loadPresentations();
    }, [loadPresentations]);

    const handleCreate = async () => {
        if (creating) return;

        setCreating(true);
        setError('');

        try {
            const presentation = createPresentation('Untitled');

            const created = await dispatch(
                createPresentationAsync(presentation)
            ).unwrap();

            dispatch(setToast({
                message: 'Presentation created',
                type: 'success'
            }));

            navigate(`/editor/${created.id}`);
        } catch {
            setError('Failed to create presentation');

            dispatch(setToast({
                message: 'Failed to create presentation',
                type: 'error'
            }));
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async (id: string) => {
        setError('');

        try {
            await dispatch(
                removePresentationAsync(id)
            ).unwrap();

            setPresentations(previous =>
                previous.filter(presentation => presentation.id !== id)
            );

            dispatch(setToast({
                message: 'Presentation deleted',
                type: 'success'
            }));
        } catch {
            setError('Failed to delete presentation');

            dispatch(setToast({
                message: 'Failed to delete presentation',
                type: 'error'
            }));
        }
    };

    return {
        presentations,
        loading,
        creating,
        error,
        loadPresentations,
        handleCreate,
        handleDelete
    };
}

export default usePresentations;