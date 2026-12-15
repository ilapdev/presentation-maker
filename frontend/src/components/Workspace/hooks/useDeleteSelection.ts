import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { getSelectedObjectIds } from '../../../store/slices/selectors';
import {
    removeObject,
    clearSelection
} from '../../../store/slices/presentationSlice';

export function useDeleteSelection() {
    const dispatch = useAppDispatch();
    const selectedObjectIds = useAppSelector(getSelectedObjectIds);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Delete' && event.key !== 'Backspace') return;

            const target = event.target;

            if (
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement ||
                (target instanceof HTMLElement && target.isContentEditable)
            ) {
                return;
            }

            if (selectedObjectIds.length === 0) return;

            event.preventDefault();

            selectedObjectIds.forEach(id => {
                dispatch(removeObject(id));
            });

            dispatch(clearSelection());
        }

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [selectedObjectIds, dispatch]);
}