import type { PayloadAction } from '@reduxjs/toolkit';
import type { PresentationState } from '../presentationSlice';
import type { TextObject } from '../../../types/objects';
import {
    type TextStyleChanges,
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

    removeSelectedObjects(state: PresentationState) {
        const slide = state.presentation?.slides.find(item => item.id === state.activeSlideId);
        if (!slide || !state.selectedObjectIds.length) return;
        const selected = new Set(state.selectedObjectIds);
        slide.objects = slide.objects.filter(object => !selected.has(object.id));
        state.selectedObjectIds = [];
    },

    moveObjects(
        state: PresentationState,
        action: PayloadAction<{
            slideId: string;
            positions: { id: string; x: number; y: number }[];
        }>
    ) {
        if (state.activeSlideId !== action.payload.slideId) return;
        const slide = state.presentation?.slides.find(item => item.id === state.activeSlideId);
        if (!slide) return;
        const positions = new Map(action.payload.positions.map(point => [point.id, point]));
        for (const object of slide.objects) {
            const point = positions.get(object.id);
            if (!point) continue;
            object.x = point.x;
            object.y = point.y;
        }
    },

    removeObject: (state: PresentationState, action: PayloadAction<string>) => {
        if (!state.presentation || !state.activeSlideId) return;

        const index = state.presentation.slides.findIndex(
            slide => slide.id === state.activeSlideId
        );

        if (index === -1) return;

        const slide = state.presentation.slides[index];

        if (!slide) return;

        state.presentation.slides[index] = removeObjFn(slide, action.payload);

        state.selectedObjectIds = state.selectedObjectIds.filter(id => id !== action.payload);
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

        
    },

    replaceImageObject(
        state: PresentationState,
        action: PayloadAction<{
            presentationId: string;
            slideId: string;
            objectId: string;
            imageUrl: string;
        }>
    ) {
        const {
            presentationId,
            slideId,
            objectId,
            imageUrl
        } = action.payload;

        if (state.presentation?.id !== presentationId) return;

        const slide = state.presentation.slides.find(
            slide => slide.id === slideId
        );

        const imageObject = slide?.objects.find(
            object => object.id === objectId
        );

        if (!imageObject || imageObject.type !== 'image') return;

        imageObject.imageUrl = imageUrl;
        imageObject.isPlaceholder = false;
    },
};
