import type { Middleware } from '@reduxjs/toolkit';
import { pushHistory, clearHistory } from './slices/historySlice.js';
import { createPresentationAsync, removePresentationAsync } from './slices/serverSlice.js';

import {
    setPresentation,
    createPresentation,
    updatePresentationName,
    addSlide,
    addSlideFromTemplate,
    removeSlides,
    moveSlide,
    duplicateSlide,
    addTextObject,
    addImageObject,
    removeSelectedObjects,
    moveObjects,
    removeObject,
    moveObject,
    resizeObject,
    resizeSelectedObjects,
    updateTextObjectStyle,
    updateTextObjectContent,
    setSlideBackgroundFill,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
    replaceImageObject,
} from './slices/presentationSlice.js';

const historyActions = new Set<string>([
    updatePresentationName.type,
    addSlide.type,
    addSlideFromTemplate.type,
    removeSlides.type,
    moveSlide.type,
    duplicateSlide.type,
    addTextObject.type,
    addImageObject.type,
    removeSelectedObjects.type,
    moveObjects.type,
    removeObject.type,
    moveObject.type,
    resizeObject.type,
    resizeSelectedObjects.type,
    updateTextObjectStyle.type,
    updateTextObjectContent.type,
    setSlideBackgroundFill.type,
    setSlideBackgroundColor.type,
    setSlideBackgroundImage.type,
    setSlideBackgroundGradient.type,
    clearSlideBackground.type,
    replaceImageObject.type,
]);

export const historyMiddleware: Middleware = store => next => action => {
    if (typeof action === 'object' && action !== null && 'type' in action) {
        const actionType = action.type;

        if (
            actionType === setPresentation.type ||
            actionType === createPresentation.type ||
            actionType === createPresentationAsync.fulfilled.type ||
            actionType === removePresentationAsync.fulfilled.type
        ) {
            store.dispatch(clearHistory());
        } else if (typeof actionType === 'string' && historyActions.has(actionType)) {
            const state = store.getState();
            const presentation = state.presentation.presentation;

            if (presentation) {
                store.dispatch(
                    pushHistory({
                        presentation,
                        activeSlideId: state.presentation.activeSlideId
                    })
                );
            }
        }
    }

    return next(action);
};
