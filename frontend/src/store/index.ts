import { configureStore } from '@reduxjs/toolkit';
import { historyMiddleware } from './historyMiddleware';
import { pushHistory, undoHistory, redoHistory } from './slices/historySlice';
import presentationReducer from './slices/presentationSlice';
import historyReducer from './slices/historySlice';
import editorReducer from './slices/editorSlice';
import commentsReducer from './slices/commentsSlice';
import uiReducer from './slices/uiSlice';
import serverReducer from './slices/serverSlice';

export const store = configureStore({
    reducer: {
        presentation: presentationReducer,
        history: historyReducer,
        editor: editorReducer,
        comments: commentsReducer,
        ui: uiReducer,
        server: serverReducer
    },
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [
                    pushHistory.type,
                    undoHistory.type,
                    redoHistory.type
                ]
            }
        }).concat(historyMiddleware)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
