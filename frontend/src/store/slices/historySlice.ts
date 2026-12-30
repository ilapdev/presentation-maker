import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';
import { mergePresentation } from '../../services/mergePresentation.js';

export interface HistoryEntry {
    presentation: Presentation;
    activeSlideId: string | null;
}

export interface HistoryState {
    past: HistoryEntry[];
    future: HistoryEntry[];
    canUndo: boolean;
    canRedo: boolean;
}

const initialState: HistoryState = {
    past: [],
    future: [],
    canUndo: false,
    canRedo: false
};

const historySlice = createSlice({
    name: 'history',
    initialState,
    reducers: {
        pushHistory: (state, action: PayloadAction<HistoryEntry>) => {
            state.past.push(action.payload);
            state.future = [];
            state.canUndo = true;
            state.canRedo = false;
        },

        undoHistory: (state, action: PayloadAction<HistoryEntry>) => {
            if (state.past.length === 0) return;
            const previousState = state.past.pop();

            if (!previousState) return;
            state.future.unshift(action.payload);
            state.canUndo = state.past.length > 0;
            state.canRedo = true;
        },

        redoHistory: (state, action: PayloadAction<HistoryEntry>) => {
            if (state.future.length === 0) return;
            const nextState = state.future.shift();

            if (!nextState) return;
            state.past.push(action.payload);
            state.canUndo = true;
            state.canRedo = state.future.length > 0;
        },

        clearHistory: (state) => {
            state.past = [];
            state.future = [];
            state.canUndo = false;
            state.canRedo = false;
        },

        rebaseHistory: (
            state,
            action: PayloadAction<{
                base: Presentation;
                remote: Presentation;
            }>
        ) => {
            const update = (entry: HistoryEntry): HistoryEntry => ({
                ...entry,
                presentation: mergePresentation(
                    action.payload.base,
                    action.payload.remote,
                    entry.presentation,
                    true
                ) as Presentation
            });

            state.past = state.past.map(update);
            state.future = state.future.map(update);
        },
    }
});

export const {
    pushHistory,
    undoHistory,
    redoHistory,
    clearHistory,
    rebaseHistory
} = historySlice.actions;

export default historySlice.reducer;