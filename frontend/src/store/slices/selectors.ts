import type { RootState } from '../index.js';

export const getPresentation = (state: RootState) =>
    state.presentation.presentation;

export const getActiveSlideId = (state: RootState) =>
    state.presentation.activeSlideId;

export const getActiveSlide = (state: RootState) => {
    const presentation = getPresentation(state);
    const activeSlideId = getActiveSlideId(state);

    if (!presentation || !activeSlideId) return null;

    return presentation.slides.find(
        slide => slide.id === activeSlideId
    ) ?? null;
};

export const getActiveSlideIndex = (state: RootState) => {
    const presentation = getPresentation(state);
    const activeSlideId = getActiveSlideId(state);

    if (!presentation || !activeSlideId) return -1;

    return presentation.slides.findIndex(
        slide => slide.id === activeSlideId
    );
};

export const getSelectedObjectIds = (state: RootState) =>
    state.presentation.selectedObjectIds;

export const getSelectedObjects = (state: RootState) => {
    const slide = getActiveSlide(state);
    const selectedIds = getSelectedObjectIds(state);

    if (!slide) return [];

    return slide.objects.filter(
        obj => selectedIds.includes(obj.id)
    );
};

export const getActiveSlideObjects = (state: RootState) =>
    getActiveSlide(state)?.objects ?? [];

export const getIsPreviewMode = (state: RootState) =>
    state.presentation.isPreviewMode;

export const getCanUndo = (state: RootState) =>
    state.history.canUndo;

export const getCanRedo = (state: RootState) =>
    state.history.canRedo;

export const getComments = (state: RootState) =>
    state.comments.comments;

export const getActiveTool = (state: RootState) => 
    state.editor.activeTool;

export const getTextToolOrigin = (state: RootState) =>
    state.editor.textToolOrigin;

export const getCommentNavigation = (state: RootState) =>
    state.editor.commentNavigation;