import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';
import type { TextObject } from '../../types/objects.js';
import type { SlideTemplate } from '../../data/slideTemplates.js';
import {
    createPresentation as createPresentationFn,
    updatePresentationName as updateNameFn
} from '../../functions/presentation.js';
import {
    addSlide as addSlideFn,
    addSlideFromTemplate as addSlideFromTemplateFn,
    removeSlides as removeSlidesFn,
    moveSlide as moveSlideFn,
    duplicateSlide as duplicateSlideFn
} from '../../functions/slide.js';
import {
    addTextObject as addTextObjFn,
    addImageObject as addImageObjFn,
    removeObject as removeObjFn,
    moveObject as moveObjFn,
    resizeObject as resizeObjFn,
    resizeSelectedObjects as resizeSelectedObjectsFn,
    updateTextObjectStyle as updateTextStyleFn,
    updateTextObjectContent as updateTextContentFn
} from '../../functions/objects.js';
import {
    setSlideBackgroundColor as setBgColorFn,
    setSlideBackgroundImage as setBgImageFn,
    setSlideBackgroundGradient as setBgGradientFn,
    clearSlideBackground as clearBgFn
} from '../../functions/background.js';

export interface PresentationState {
    presentation: Presentation | null;
    activeSlideId: string | null;
    selectedObjectIds: string[];
    isPreviewMode: boolean;
}

const initialState: PresentationState = {
    presentation: null,
    activeSlideId: null,
    selectedObjectIds: [],
    isPreviewMode: false,
};

const presentationSlice = createSlice({
    name: 'presentation',
    initialState,
    reducers: {
        setPresentation: (state, action: PayloadAction<Presentation>) => {
            state.presentation = action.payload;
            state.activeSlideId = action.payload.slides[0]?.id || null;
            state.selectedObjectIds = [];
        },

        restorePresentationState: (
            state,
            action: PayloadAction<{
                presentation: Presentation;
                activeSlideId: string | null;
            }>
        ) => {
            state.presentation = action.payload.presentation;
            state.activeSlideId = action.payload.activeSlideId;
            state.selectedObjectIds = [];
        },
    
        setActiveSlide: (state, action: PayloadAction<string>) => {
            state.activeSlideId = action.payload;
            state.selectedObjectIds = [];
        },

        toggleSelectObject: (state, action: PayloadAction<string>) => {
            const index = state.selectedObjectIds.indexOf(action.payload);

            if (index === -1) {
                state.selectedObjectIds.push(action.payload);
            } else {
                state.selectedObjectIds.splice(index, 1);
            }
        },

        clearSelection: (state) => {
            state.selectedObjectIds = [];
        },

        setPreviewMode: (state, action: PayloadAction<boolean>) => {
            state.isPreviewMode = action.payload;
        },

        createPresentation: (state, action: PayloadAction<string>) => {
            state.presentation = createPresentationFn(action.payload);
            state.activeSlideId = state.presentation.slides[0]?.id || null;
            state.selectedObjectIds = [];
        },

        updatePresentationName: (state, action: PayloadAction<string>) => {
            if (!state.presentation) return;
            state.presentation = updateNameFn(
                state.presentation,
                action.payload
            );
        },

        addSlide: (state, action: PayloadAction<string | undefined>) => {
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

        addSlideFromTemplate: (state, action: PayloadAction<SlideTemplate>) => {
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

        removeSlides: (state, action: PayloadAction<string[]>) => {
            if (!state.presentation) return;
            state.presentation = removeSlidesFn(
                state.presentation,
                action.payload
            );

            if (!state.presentation.slides.some(
                slide => slide.id === state.activeSlideId
            )) {
                state.activeSlideId = state.presentation.slides[0]?.id || null;
            }
            state.selectedObjectIds = [];
        },

        moveSlide: (
            state,
            action: PayloadAction<{ slideId: string; newIndex: number }>
        ) => {
            if (!state.presentation) return;
            state.presentation = moveSlideFn(
                state.presentation,
                action.payload.slideId,
                action.payload.newIndex
            );
        },

        duplicateSlide: (state, action: PayloadAction<string>) => {
            if (!state.presentation) return;
            state.presentation = duplicateSlideFn(
                state.presentation,
                action.payload
            );
        },

        addTextObject: (
            state,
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
            state,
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

        removeObject: (state, action: PayloadAction<string>) => {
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
            state,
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
            state,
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
            state,
            action: PayloadAction<{
                selectedIds: string[];
                startBounds: {
                    x: number;
                    y: number;
                    width: number;
                    height: number;
                };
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
                action.payload.newHeight
            );
        },

        updateTextObjectStyle: (
            state,
            action: PayloadAction<{
                id: string;
                fontFamily: string;
                fontSize: number;
                fontColor: string;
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
                action.payload.fontFamily,
                action.payload.fontSize,
                action.payload.fontColor
            );
        },

        updateTextObjectContent: (
            state,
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

        setSlideBackgroundColor: (state, action: PayloadAction<string>) => {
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

        setSlideBackgroundImage: (state, action: PayloadAction<string>) => {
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
            state,
            action: PayloadAction<{ colors: string[]; angle?: number }>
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

        clearSlideBackground: (state) => {
            if (!state.presentation || !state.activeSlideId) return;
            const index = state.presentation.slides.findIndex(
                slide => slide.id === state.activeSlideId
            );

            if (index === -1) return;
            const slide = state.presentation.slides[index];

            if (!slide) return;
            state.presentation.slides[index] = clearBgFn(slide);
        },
    },
});

export const {
    setPresentation,
    setActiveSlide,
    toggleSelectObject,
    clearSelection,
    setPreviewMode,
    createPresentation,
    updatePresentationName,
    addSlide,
    addSlideFromTemplate,
    removeSlides,
    moveSlide,
    duplicateSlide,
    addTextObject,
    addImageObject,
    removeObject,
    moveObject,
    resizeObject,
    resizeSelectedObjects,
    updateTextObjectStyle,
    updateTextObjectContent,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
    restorePresentationState
} = presentationSlice.actions;

export default presentationSlice.reducer;
