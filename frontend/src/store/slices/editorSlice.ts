import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type EditorTool = 'move' | 'comment' | 'text';

export type Position = {
    x: number;
    y: number;
};

type EditorState = {
    activeTool: EditorTool;
    textToolOrigin: Position | null;
    commentNavigation: {
        commentId: string;
        slideId: string;
        requestId: number;
    } | null;
};

const initialState: EditorState = {
    activeTool: 'move',
    textToolOrigin: null,
    commentNavigation: null
};

const editorSlice = createSlice({
    name: 'editor',
    initialState,
    reducers: {
        setActiveTool(state, action: PayloadAction<EditorTool>) {
            state.activeTool = action.payload;
        },

        setTextToolOrigin(state, action: PayloadAction<Position | null>) {
            state.textToolOrigin = action.payload;
        },

        openCommentFromSidebar(
            state,
            action: PayloadAction<{
                commentId: string;
                slideId: string;
            }>
        ) {
            state.commentNavigation = {
                ...action.payload,
                requestId: (state.commentNavigation?.requestId ?? 0) + 1
            };
        }
    }
});

export const {
    setActiveTool,
    setTextToolOrigin,
    openCommentFromSidebar
} = editorSlice.actions;

export default editorSlice.reducer;
