import type { PayloadAction } from '@reduxjs/toolkit';
import type { PresentationState } from '../presentationSlice';
import type { TextObject } from '../../../types/objects';
import type { TextStyleChanges } from '../../../functions/objects';
import {
    addTextObject as addTextObjFn,
    addImageObject as addImageObjFn,
    removeObject as removeObjFn,
    moveObject as moveObjFn,
    resizeObject as resizeObjFn,
    resizeSelectedObjects as resizeSelectedObjectsFn,
    updateTextObjectStyle as updateTextStyleFn,
    updateTextObjectContent as updateTextContentFn
} from '../../../functions/objects';

export const objectReducers = {
    addTextObject: (
        state: PresentationState,
        action: PayloadAction<{
            content: string;
            x: number;
            y: number;
            width: number;
            height: number;
            fontFamily: string;
            fontSize: number;
            fontColor: string;
            fontWeight?: TextObject['fontWeight'];
            textAlign?: TextObject['textAlign'];
        }>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = addTextObjFn(
            slide,
            action.payload.content,
            action.payload.x,
            action.payload.y,
            action.payload.width,
            action.payload.height,
            action.payload.fontFamily,
            action.payload.fontSize,
            action.payload.fontColor,
            action.payload.fontWeight,
            action.payload.textAlign
        );
    },

    addImageObject: (
        state: PresentationState,
        action: PayloadAction<{
            imageUrl: string;
            x: number;
            y: number;
            width: number;
            height: number;
        }>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = addImageObjFn(
            slide,
            action.payload.imageUrl,
            action.payload.x,
            action.payload.y,
            action.payload.width,
            action.payload.height
        );
    },

    removeObject: (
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

        state.presentation.slides[index] = removeObjFn(
            slide,
            action.payload
        );

        state.selectedObjectIds = state.selectedObjectIds.filter(
            id => id !== action.payload
        );
    },

    moveObject: (
        state: PresentationState,
        action: PayloadAction<{
            id: string;
            newX: number;
            newY: number;
        }>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = moveObjFn(
            slide,
            action.payload.id,
            action.payload.newX,
            action.payload.newY
        );
    },

    resizeObject: (
        state: PresentationState,
        action: PayloadAction<{
            id: string;
            newWidth: number;
            newHeight: number;
        }>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = resizeObjFn(
            slide,
            action.payload.id,
            action.payload.newWidth,
            action.payload.newHeight
        );
    },

    resizeSelectedObjects: (
        state: PresentationState,
        action: PayloadAction<{
            selectedIds: string[];
            startBounds: {
                x: number;
                y: number;
                width: number;
                height: number;
            };
            newX?: number;
            newY?: number;
            newWidth: number;
            newHeight: number;
        }>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = resizeSelectedObjectsFn(
            slide,
            action.payload.selectedIds,
            action.payload.startBounds,
            action.payload.newWidth,
            action.payload.newHeight,
            action.payload.newX,
            action.payload.newY
        );
    },

    updateTextObjectStyle: (
        state: PresentationState,
        action: PayloadAction<{
            id: string;
            changes: TextStyleChanges;
        }>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = updateTextStyleFn(
            slide,
            action.payload.id,
            action.payload.changes
        );
    },

    updateTextObjectContent: (
        state: PresentationState,
        action: PayloadAction<{
            id: string;
            content: string;
        }>
    ) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = updateTextContentFn(
            slide,
            action.payload.id,
            action.payload.content
        );
    }
};