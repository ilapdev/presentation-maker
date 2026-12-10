import { configureStore } from '@reduxjs/toolkit';
import presentationReducer from './slices/presentationSlice.js';
import historyReducer from './slices/historySlice.js';
import { historyMiddleware } from './historyMiddleware.js';
import editorReducer from './slices/editorSlice';
import commentsReducer from './slices/commentsSlice';

export const store = configureStore({
    reducer: {
        presentation: presentationReducer,
        history: historyReducer,
        editor: editorReducer,
        comments: commentsReducer
    },
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware().concat(historyMiddleware)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
