import type { PayloadAction } from '@reduxjs/toolkit';
import type { PresentationState } from '../presentationSlice';
import type { ColorFill } from '../../../types/fill';
import {
    setSlideBackgroundColor as setBgColorFn,
    setSlideBackgroundImage as setBgImageFn,
    setSlideBackgroundGradient as setBgGradientFn,
    clearSlideBackground as clearBgFn,
    setSlideBackgroundFill as setBgFillFn
} from '../../../functions/background';

export const backgroundReducers = {
    setSlideBackgroundColor: (
        state: PresentationState,
        action: PayloadAction<string>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = setBgColorFn(
            slide,
            action.payload
        );
    },

    setSlideBackgroundFill: (
        state: PresentationState,
        action: PayloadAction<ColorFill>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = setBgFillFn(
            slide,
            action.payload
        );
    },

    setSlideBackgroundImage: (
        state: PresentationState,
        action: PayloadAction<string>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = setBgImageFn(
            slide,
            action.payload
        );
    },

    setSlideBackgroundGradient: (
        state: PresentationState,
        action: PayloadAction<{
            colors: string[];
            angle?: number;
        }>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = setBgGradientFn(
            slide,
            action.payload.colors,
            action.payload.angle
        );
    },

    clearSlideBackground: (state: PresentationState) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = clearBgFn(slide);
    }
};