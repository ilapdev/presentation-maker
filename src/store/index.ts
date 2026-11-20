import { configureStore } from '@reduxjs/toolkit';
import presentationReducer from './slices/presentationSlice.js';
import historyReducer from './slices/historySlice.js';
import { historyMiddleware } from './historyMiddleware.js';

export const store = configureStore({
    reducer: {
        presentation: presentationReducer,
        history: historyReducer
    },
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware().concat(historyMiddleware)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
