import type { PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../../types/presentation';
import type { PresentationState } from '../presentationSlice';
import {
    createPresentation as createPresentationFn,
    updatePresentationName as updateNameFn
} from '../../../functions/presentation';

export const presentationReducers = {
    setPresentation: (
        state: PresentationState,
        action: PayloadAction<Presentation>
    ) => {
        state.presentation = action.payload;
        state.activeSlideId = action.payload.slides[0]?.id || null;
        state.selectedObjectIds = [];
    },

    restorePresentationState: (
        state: PresentationState,
        action: PayloadAction<{
            presentation: Presentation;
            activeSlideId: string | null;
        }>
    ) => {
        state.presentation = action.payload.presentation;
        state.activeSlideId = action.payload.activeSlideId;
        state.selectedObjectIds = [];
    },

    applyRealtimePresentation: (
        state: PresentationState,
        action: PayloadAction<Presentation>
    ) => {
        const previousIndex =
            state.presentation?.slides.findIndex(
                slide => slide.id === state.activeSlideId
            ) ?? 0;

        state.presentation = action.payload;

        const activeSlide = action.payload.slides.find(
            slide => slide.id === state.activeSlideId
        );

        if (!activeSlide) {
            const index = Math.max(
                0,
                Math.min(
                    previousIndex,
                    action.payload.slides.length - 1
                )
            );

            state.activeSlideId =
                action.payload.slides[index]?.id ?? null;
        }

        const slide = action.payload.slides.find(
            item => item.id === state.activeSlideId
        );

        state.selectedObjectIds = state.selectedObjectIds.filter(
            id => slide?.objects.some(object => object.id === id)
        );
    },

    createPresentation: (
        state: PresentationState,
        action: PayloadAction<string>
    ) => {
        state.presentation = createPresentationFn(action.payload);
        state.activeSlideId = state.presentation.slides[0]?.id || null;
        state.selectedObjectIds = [];
    },

    updatePresentationName: (
        state: PresentationState,
        action: PayloadAction<string>
    ) => {
        if (!state.presentation) return;

        state.presentation = updateNameFn(
            state.presentation,
            action.payload
        );
    },
    

    setPreviewMode: (
        state: PresentationState,
        action: PayloadAction<boolean>
    ) => {
        state.isPreviewMode = action.payload;
    }
    
};

