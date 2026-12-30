import type { AppDispatch, RootState } from '../index.js';
import {
    undoHistory,
    redoHistory
} from './historySlice.js';
import {
    restorePresentationState
} from './presentationSlice.js';


export const undo = () =>
    (dispatch: AppDispatch, getState: () => RootState): void => {
        const state = getState();
        const previous = state.history.past[
            state.history.past.length - 1
        ];
        const presentation = state.presentation.presentation;

        if (!previous || !presentation) return;
        dispatch(undoHistory({
            presentation,
            activeSlideId: state.presentation.activeSlideId
        }));

        dispatch(restorePresentationState(previous));
    };


export const redo = () =>
    (dispatch: AppDispatch, getState: () => RootState): void => {
        const state = getState();
        const next = state.history.future[0];
        const presentation = state.presentation.presentation;

        if (!next || !presentation) return;
        dispatch(redoHistory({
            presentation,
            activeSlideId: state.presentation.activeSlideId
        }));

        dispatch(restorePresentationState(next));
    };