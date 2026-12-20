import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type EditorTool = 'move' | 'comment' | 'text';

type EditorState = {
    activeTool: EditorTool;
};

const initialState: EditorState = {
    activeTool: 'move'
};

const editorSlice = createSlice({
    name: 'editor',
    initialState,
    reducers: {
        setActiveTool(
            state,
            action: PayloadAction<EditorTool>
        ) {
            state.activeTool = action.payload;
        }
    }
});

export const { setActiveTool } = editorSlice.actions;

export default editorSlice.reducer;