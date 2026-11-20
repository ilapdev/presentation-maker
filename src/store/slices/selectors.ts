import type { RootState } from '../index.js';

export const getPresentation = (state: RootState) =>
    state.presentation.presentation;

export const getActiveSlide = (state: RootState) => {
    const presentation = state.presentation.presentation;
    const activeSlideId = state.presentation.activeSlideId;

    if (!presentation || !activeSlideId) return null;

    return presentation.slides.find(
        slide => slide.id === activeSlideId
    ) ?? null;
};

export const getSelectedObjectIds = (state: RootState) =>
    state.presentation.selectedObjectIds;

export const getSelectedObjects = (state: RootState) => {
    const slide = getActiveSlide(state);
    const selectedIds = state.presentation.selectedObjectIds;

    if (!slide) return [];

    return slide.objects.filter(
        obj => selectedIds.includes(obj.id)
    );
};

export const getIsPreviewMode = (state: RootState) =>
    state.presentation.isPreviewMode;
