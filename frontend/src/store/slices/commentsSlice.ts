import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { SlideComment } from '../../types/comment';
import {
    getComments,
    createComment,
    deleteComment,
    resolveComment,
    moveComment
} from '../../services/comments';
import type { CreateCommentData } from '../../services/comments';

export const moveCommentAsync = createAsyncThunk(
    'comments/moveComment',
    moveComment
);

export const fetchComments = createAsyncThunk(
    'comments/fetchComments',
    async (presentationId: string) => {
        return await getComments(presentationId);
    }
);

export const addCommentAsync = createAsyncThunk(
    'comments/addComment',
    async (data: CreateCommentData) => {
        return await createComment(data);
    }
);

export const removeCommentAsync = createAsyncThunk(
    'comments/removeComment',
    async (id: string) => {
        await deleteComment(id);

        return id;
    }
);

export const resolveCommentAsync = createAsyncThunk(
    'comments/resolveComment',
    async (id: string) => {
        await resolveComment(id);

        return id;
    }
);

export type CommentsState = {
    comments: SlideComment[];
    loading: boolean;
    error: string | null;
    requestId: string | null;
};

const initialState: CommentsState = {
    comments: [],
    loading: false,
    error: null,
    requestId: null
};

const commentsSlice = createSlice({
    name: 'comments',
    initialState,

    reducers: {
        clearComments(state) {
            state.comments = [];
            state.loading = false;
            state.error = null;
            state.requestId = null;
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchComments.pending, (state, action) => {
                state.loading = true;
                state.error = null;
                state.requestId = action.meta.requestId;
            })

            .addCase(fetchComments.fulfilled, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;

                state.loading = false;
                state.comments = action.payload;
                state.requestId = null;
            })

            .addCase(fetchComments.rejected, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;

                state.loading = false;
                state.error = action.error.message ?? 'Failed to load comments';
                state.requestId = null;
            })

           .addCase(addCommentAsync.fulfilled, (state, action) => {
                const exists = state.comments.some(
                    comment => comment.id === action.payload.id
                );

                if (!exists) {
                    state.comments.push(action.payload);
                }
            })

            .addCase(removeCommentAsync.fulfilled, (state, action) => {
                state.comments = state.comments.filter(
                    comment =>
                        comment.id !== action.payload &&
                        comment.parentId !== action.payload
                );
            })
            .addCase(moveCommentAsync.fulfilled, (state, action) => {
                const { id, x, y } = action.payload;

                for (const comment of state.comments) {
                    if (comment.id === id || comment.parentId === id) {
                        comment.x = x;
                        comment.y = y;
                    }
                }
            })

            .addCase(resolveCommentAsync.fulfilled, (state, action) => {
                const comment = state.comments.find(
                    comment => comment.id === action.payload
                );

                if (comment) {
                    comment.resolved = true;
                }
            });
    }
});

export const { clearComments } = commentsSlice.actions;

export default commentsSlice.reducer;