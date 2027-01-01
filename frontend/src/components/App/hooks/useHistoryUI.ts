import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks.js';
import { undo, redo } from '../../../store/slices/historyActions.js';

type HistoryUI = {
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
};

export function useHistoryUI(): HistoryUI {
    const dispatch = useAppDispatch();

    const canUndo = useAppSelector(state => state.history.canUndo);
    const canRedo = useAppSelector(state => state.history.canRedo);

    const onUndo = useCallback(() => {
        dispatch(undo());
    }, [dispatch]);

    const onRedo = useCallback(() => {
        dispatch(redo());
    }, [dispatch]);

    return {
        canUndo,
        canRedo,
        onUndo,
        onRedo
    };
}