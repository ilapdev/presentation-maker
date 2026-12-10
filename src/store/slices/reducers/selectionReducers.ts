import type { PayloadAction } from '@reduxjs/toolkit';
import type { PresentationState } from '../presentationSlice';

export const selectionReducers = {
    toggleSelectObject: (
        state: PresentationState,
        action: PayloadAction<string>
    ) => {
        const index = state.selectedObjectIds.indexOf(action.payload);

        if (index === -1) {
            state.selectedObjectIds.push(action.payload);
        } else {
            state.selectedObjectIds.splice(index, 1);
        }
    },

    clearSelection: (state: PresentationState) => {
        state.selectedObjectIds = [];
    }
};