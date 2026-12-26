import {
    createSlice,
    type PayloadAction
} from '@reduxjs/toolkit';


type ToastData = {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info';
};

type UiState = {
    toast: ToastData | null;
};

const initialState: UiState = {
    toast: null
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        setToast(state, action: PayloadAction<ToastData>) {
            state.toast = action.payload;
        },

        clearToast(state) {
            state.toast = null;
        }
    }
});

export const {
    setToast,
    clearToast
} = uiSlice.actions;

export default uiSlice.reducer;