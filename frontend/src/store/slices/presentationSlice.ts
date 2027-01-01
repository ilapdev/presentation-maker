import { createSlice } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation';
import { presentationReducers } from './reducers/presentationReducers';
import { slideReducers } from './reducers/slideReducers';
import { objectReducers } from './reducers/objectReducers';
import { backgroundReducers } from './reducers/backgroundReducers';
import { selectionReducers } from './reducers/selectionReducers';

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
    isPreviewMode: false
};

const presentationSlice = createSlice({
    name: 'presentation',
    initialState,
    reducers: {
        ...presentationReducers,
        ...slideReducers,
        ...objectReducers,
        ...backgroundReducers,
        ...selectionReducers
    }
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
    removeSelectedObjects,
    moveObjects,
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
    restorePresentationState,
    setSlideBackgroundFill,
    applyRealtimePresentation,
    replaceImageObject
} = presentationSlice.actions;

export default presentationSlice.reducer;
