import { useAppDispatch, useAppSelector } from '../../../store/hooks.js';
import {
    undo,
    redo
} from '../../../store/slices/historyActions.js';

type HistoryUI = {
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
};

export function useHistoryUI(): HistoryUI {
    const dispatch = useAppDispatch();
    const canUndo = useAppSelector(
        state => state.history.canUndo
    );

    const canRedo = useAppSelector(
        state => state.history.canRedo
    );

    const onUndo = () => {
        dispatch(undo());
    };

    const onRedo = () => {
        dispatch(redo());
    };
    
    return {
        canUndo,
        canRedo,
        onUndo,
        onRedo
    };
}
