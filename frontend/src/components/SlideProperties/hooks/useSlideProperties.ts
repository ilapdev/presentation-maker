import { useState } from 'react';
import type { TextObject } from '../../../types/objects.js';
import type { ColorFill } from '../../../types/fill.js';
import type { TextStyleChanges } from '../../../functions/objects.js';
import { createGradient, normalizeGradient } from '../../../functions/gradient.js';
import { useAppDispatch, useAppSelector } from '../../../store/hooks.js';
import { getActiveSlide, getSelectedObjectIds } from '../../../store/slices/selectors.js';
import {
    updateTextObjectStyle,
    setSlideBackgroundFill
} from '../../../store/slices/presentationSlice.js';

type ColorTarget = 'background' | 'text';

export function useSlideProperties() {
    const dispatch = useAppDispatch();

    const slide = useAppSelector(getActiveSlide);
    const selectedObjectIds = useAppSelector(getSelectedObjectIds);

    const selectedObject = slide?.objects.find(object => selectedObjectIds.includes(object.id));

    const textObject: TextObject | null = selectedObject?.type === 'text' ? selectedObject : null;

    const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);

    const [activeColorTarget, setActiveColorTarget] = useState<ColorTarget>('background');

    const textFill: ColorFill = textObject?.fill ?? {
        type: 'solid',
        color: textObject?.fontColor ?? '#000000'
    };

    const backgroundFill: ColorFill =
        slide?.background.type === 'gradient'
            ? normalizeGradient(slide.background)
            : {
                  type: 'solid',
                  color: slide?.background.type === 'solid' ? slide.background.color : '#FFFFFF'
              };

    const currentFill = activeColorTarget === 'text' ? textFill : backgroundFill;

    const applyTextStyleChange = (changes: TextStyleChanges) => {
        if (!textObject) return;

        dispatch(
            updateTextObjectStyle({
                id: textObject.id,
                changes
            })
        );
    };

    const applyFill = (target: ColorTarget, fill: ColorFill) => {
        if (!slide) return;

        if (target === 'background') {
            dispatch(setSlideBackgroundFill(fill));
            return;
        }

        if (fill.type === 'solid') {
            applyTextStyleChange({
                fill,
                fontColor: fill.color
            });
        } else {
            applyTextStyleChange({ fill });
        }
    };

    const openColorPicker = (target: ColorTarget, type?: 'solid' | 'gradient') => {
        if (!slide) return;

        setActiveColorTarget(target);

        const fill = target === 'text' ? textFill : backgroundFill;

        if (type === 'gradient' && fill.type === 'solid') {
            applyFill(target, createGradient(fill.color));
        }

        if (
            target === 'background' &&
            type === 'solid' &&
            (slide.background.type === 'image' || slide.background.type === 'none')
        ) {
            applyFill(target, { type: 'solid', color: '#FFFFFF' });
        }

        if (type === 'solid' && fill.type === 'gradient') {
            applyFill(target, {
                type: 'solid',
                color: fill.stops[0]?.color ?? '#000000'
            });
        }

        setIsColorPickerOpen(true);
    };

    const handleColorChange = (fill: ColorFill) => {
        applyFill(activeColorTarget, fill);
    };

    const colorPickerTitle = activeColorTarget === 'text' ? 'Color' : 'Color Background';

    return {
        textObject,
        applyTextStyleChange,
        openColorPicker,
        handleColorChange,
        currentFill,
        colorPickerTitle,
        isColorPickerOpen,
        setIsColorPickerOpen
    };
}
