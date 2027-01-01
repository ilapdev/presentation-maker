import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type ToastData = {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info';
};

type UiState = {
    toast: ToastData | null;
    nextId: number;
};

const initialState: UiState = {
    toast: null,
    nextId: 1
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        setToast(state, action: PayloadAction<Omit<ToastData, 'id'>>) {
            state.toast = { ...action.payload, id: state.nextId++ };
        },

        clearToast(state, action: PayloadAction<number>) {
            if (state.toast?.id !== action.payload) return;

            state.toast = null;
        }
    }
});

export const { setToast, clearToast } = uiSlice.actions;

export default uiSlice.reducer;
