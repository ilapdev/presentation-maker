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
};

const initialState: EditorState = {
    activeTool: 'move',
    textToolOrigin: null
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
        }
    }
});

export const { setActiveTool, setTextToolOrigin } = editorSlice.actions;

export default editorSlice.reducer;
