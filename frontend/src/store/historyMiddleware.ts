import type { Middleware } from '@reduxjs/toolkit';
import { pushHistory, clearHistory } from './slices/historySlice.js';
import { createPresentationAsync, removePresentationAsync } from './slices/serverSlice.js';

import {
    beginHistoryGroup,
    endHistoryGroup
} from './historyGrouping';

import {
    undoHistory,
    redoHistory
} from './slices/historySlice';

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

const fillActions = new Set<string>([
    updateTextObjectStyle.type,
    setSlideBackgroundFill.type,
    setSlideBackgroundColor.type,
    setSlideBackgroundGradient.type
]);

export const historyMiddleware: Middleware = store => {
    let isGroupActive = false;
    let hasGroupSnapshot = false;
    let groupTarget = '';

    function resetGroupSnapshot() {
        hasGroupSnapshot = false;
        groupTarget = '';
    }

    return next => action => {
        if (
            typeof action !== 'object' ||
            action === null ||
            !('type' in action) ||
            typeof action.type !== 'string'
        ) {
            return next(action);
        }

        const actionType = action.type;

        if (actionType === beginHistoryGroup.type) {
            isGroupActive = true;
            resetGroupSnapshot();

            return next(action);
        }

        if (actionType === endHistoryGroup.type) {
            isGroupActive = false;
            resetGroupSnapshot();

            return next(action);
        }

        if (
            actionType === undoHistory.type ||
            actionType === redoHistory.type ||
            actionType === clearHistory.type
        ) {
            resetGroupSnapshot();

            return next(action);
        }

        const shouldClearHistory =
            actionType === setPresentation.type ||
            actionType === createPresentation.type ||
            actionType === createPresentationAsync.fulfilled.type ||
            actionType === removePresentationAsync.fulfilled.type;

        if (shouldClearHistory) {
            isGroupActive = false;
            resetGroupSnapshot();
            store.dispatch(clearHistory());

            return next(action);
        }

        if (!historyActions.has(actionType)) {
            return next(action);
        }

        const state = store.getState();
        const presentation = state.presentation.presentation;

        if (!presentation) {
            return next(action);
        }

        let objectId = '';

        if (
            'payload' in action &&
            typeof action.payload === 'object' &&
            action.payload !== null &&
            'id' in action.payload &&
            typeof action.payload.id === 'string'
        ) {
            objectId = action.payload.id;
        }

        const currentTarget = JSON.stringify([
            presentation.id,
            state.presentation.activeSlideId,
            actionType,
            objectId
        ]);

        const shouldGroup =
            isGroupActive && fillActions.has(actionType);

        const alreadySaved =
            shouldGroup &&
            hasGroupSnapshot &&
            groupTarget === currentTarget;

        if (!alreadySaved) {
            store.dispatch(
                pushHistory({
                    presentation,
                    activeSlideId: state.presentation.activeSlideId
                })
            );
        }

        if (shouldGroup) {
            hasGroupSnapshot = true;
            groupTarget = currentTarget;
        } else {
            resetGroupSnapshot();
        }

        return next(action);
    };
};