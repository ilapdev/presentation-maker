import { useCallback } from 'react';
import { useAppDispatch } from '../../../store/hooks';
import { updateTextObjectContent } from '../../../store/slices/presentationSlice';

export function useTextChange() {
    const dispatch = useAppDispatch();

    return useCallback((objectId: string, content: string) => {
        dispatch(updateTextObjectContent({
            id: objectId,
            content
        }));
    }, [dispatch]);
}
