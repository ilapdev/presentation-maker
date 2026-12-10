import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { SlideComment } from '../../types/comment';

type CommentsState = {
    comments: SlideComment[];
};

const initialState: CommentsState = {
    comments: []
};

const commentsSlice = createSlice({
    name: 'comments',
    initialState,
    reducers: {
        addComment(state, action: PayloadAction<SlideComment>) {
            state.comments.push(action.payload);
        },

        removeComment(state, action: PayloadAction<string>) {
            state.comments = state.comments.filter(
                comment => comment.id !== action.payload
            );
        },

        resolveComment(state, action: PayloadAction<string>) {
            const comment = state.comments.find(
                comment => comment.id === action.payload
            );

            if (comment) {
                comment.resolved = true;
            }
        },

        setComments(state, action: PayloadAction<SlideComment[]>) {
            state.comments = action.payload;
        }
    }
});

export const {
    addComment,
    removeComment,
    resolveComment,
    setComments
} = commentsSlice.actions;

export default commentsSlice.reducer;