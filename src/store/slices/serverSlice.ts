import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    getPresentations,
    getPresentation,
    savePresentation,
    createPresentation,
    deletePresentation
} from '../../services/presentation';
import type { Presentation } from '../../types/presentation';

export const fetchPresentations = createAsyncThunk(
    'server/fetchPresentations',
    async () => await getPresentations()
);

export const fetchPresentation = createAsyncThunk(
    'server/fetchPresentation',
    async (id: string) => await getPresentation(id)
);

export const savePresentationAsync = createAsyncThunk(
    'server/savePresentation',
    async (presentation: Presentation) => {
        await savePresentation(presentation);
    }
);

export const createPresentationAsync = createAsyncThunk(
    'server/createPresentation',
    async (presentation: Presentation) => {
        return await createPresentation(presentation);
    }
);

export const removePresentationAsync = createAsyncThunk(
    'server/removePresentation',
    async (id: string) => {
        await deletePresentation(id);
    }
);

export interface ServerState {
    status: 'idle' | 'loading' | 'saving' | 'error';
    error: string | null;
}

const initialState: ServerState = {
    status: 'idle',
    error: null
};

const serverSlice = createSlice({
    name: 'server',
    initialState,

    reducers: {
        clearError(state) {
            state.error = null;
            state.status = 'idle';
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchPresentations.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchPresentations.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(fetchPresentations.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Failed to load presentations';
            })

            .addCase(fetchPresentation.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchPresentation.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(fetchPresentation.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Failed to load presentation';
            })

            .addCase(savePresentationAsync.pending, (state) => {
                state.status = 'saving';
                state.error = null;
            })
            .addCase(savePresentationAsync.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(savePresentationAsync.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Failed to save presentation';
            })

            .addCase(createPresentationAsync.pending, (state) => {
                state.status = 'saving';
                state.error = null;
            })
            .addCase(createPresentationAsync.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(createPresentationAsync.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Failed to create presentation';
            })

            .addCase(removePresentationAsync.pending, (state) => {
                state.status = 'saving';
                state.error = null;
            })
            .addCase(removePresentationAsync.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(removePresentationAsync.rejected, (state, action) => {
                state.status = 'error';
                state.error = action.error.message ?? 'Failed to delete presentation';
            });
    }
});

export const { clearError } = serverSlice.actions;

export default serverSlice.reducer;