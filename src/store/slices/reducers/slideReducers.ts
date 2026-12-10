import type { PayloadAction } from '@reduxjs/toolkit';
import type { PresentationState } from '../presentationSlice';
import type { SlideTemplate } from '../../../data/slideTemplates';

import {
    addSlide as addSlideFn,
    addSlideFromTemplate as addSlideFromTemplateFn,
    removeSlides as removeSlidesFn,
    moveSlide as moveSlideFn,
    duplicateSlide as duplicateSlideFn
} from '../../../functions/slide';

export const slideReducers = {
    setActiveSlide: (
        state: PresentationState,
        action: PayloadAction<string>
    ) => {
        state.activeSlideId = action.payload;
        state.selectedObjectIds = [];
    },

    addSlide: (
        state: PresentationState,
        action: PayloadAction<string | undefined>
    ) => {
        if (!state.presentation) return;

        state.presentation = addSlideFn(
            state.presentation,
            action.payload
        );

        const lastSlide = state.presentation.slides[
            state.presentation.slides.length - 1
        ];

        if (lastSlide) {
            state.activeSlideId = lastSlide.id;
            state.selectedObjectIds = [];
        }
    },

    addSlideFromTemplate: (
        state: PresentationState,
        action: PayloadAction<SlideTemplate>
    ) => {
        if (!state.presentation) return;

        state.presentation = addSlideFromTemplateFn(
            state.presentation,
            action.payload
        );

        const lastSlide = state.presentation.slides[
            state.presentation.slides.length - 1
        ];

        if (lastSlide) {
            state.activeSlideId = lastSlide.id;
            state.selectedObjectIds = [];
        }
    },

    removeSlides: (
        state: PresentationState,
        action: PayloadAction<string[]>
    ) => {
        if (!state.presentation) return;

        state.presentation = removeSlidesFn(
            state.presentation,
            action.payload
        );

        if (!state.presentation.slides.some(
            slide => slide.id === state.activeSlideId
        )) {
            state.activeSlideId =
                state.presentation.slides[0]?.id || null;
        }

        state.selectedObjectIds = [];
    },

    moveSlide: (
        state: PresentationState,
        action: PayloadAction<{
            slideId: string;
            newIndex: number;
        }>
    ) => {
        if (!state.presentation) return;

        state.presentation = moveSlideFn(
            state.presentation,
            action.payload.slideId,
            action.payload.newIndex
        );
    },

    duplicateSlide: (
        state: PresentationState,
        action: PayloadAction<string>
    ) => {
        if (!state.presentation) return;

        state.presentation = duplicateSlideFn(
            state.presentation,
            action.payload
        );
    }
};