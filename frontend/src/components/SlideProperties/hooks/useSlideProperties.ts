import { useState } from 'react';

import type { ColorFill } from '../../../types/fill';
import type { TextStyleChanges } from '../../../functions/objects';

import {
    createGradient,
    normalizeGradient
} from '../../../functions/gradient';

import {
    useAppDispatch,
    useAppSelector
} from '../../../store/hooks';

import {
    getActiveSlide,
    getSelectedObjectIds
} from '../../../store/slices/selectors';

import {
    updateTextObjectStyle,
    setSlideBackgroundFill
} from '../../../store/slices/presentationSlice';

type ColorTarget = 'background' | 'text';
type ColorFillType = 'solid' | 'gradient';

export function useSlideProperties() {
    const dispatch = useAppDispatch();

    const activeSlide = useAppSelector(getActiveSlide);
    const selectedObjectIds = useAppSelector(getSelectedObjectIds);

    const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);

    const [activeColorTarget, setActiveColorTarget] =
        useState<ColorTarget>('background');

    const selectedObject = activeSlide?.objects.find(
        object => selectedObjectIds.includes(object.id)
    );

    const textObject = selectedObject?.type === 'text'
        ? selectedObject
        : null;

    const textFill: ColorFill = textObject?.fill ?? {
        type: 'solid',
        color: textObject?.fontColor ?? '#000000'
    };

    let backgroundFill: ColorFill = {
        type: 'solid',
        color: '#FFFFFF'
    };

    if (activeSlide?.background.type === 'gradient') {
        backgroundFill = normalizeGradient(activeSlide.background);
    } else if (activeSlide?.background.type === 'solid') {
        backgroundFill = {
            type: 'solid',
            color: activeSlide.background.color
        };
    }

    const currentFill = activeColorTarget === 'text'
        ? textFill
        : backgroundFill;

    const colorPickerTitle = activeColorTarget === 'text'
        ? 'Color'
        : 'Color Background';

    function applyTextStyleChange(changes: TextStyleChanges) {
        if (!textObject) return;

        dispatch(updateTextObjectStyle({
            id: textObject.id,
            changes
        }));
    }

    function applyColorFill(target: ColorTarget, fill: ColorFill) {
        if (!activeSlide) return;

        if (target === 'background') {
            dispatch(setSlideBackgroundFill(fill));
            return;
        }

        if (fill.type === 'solid') {
            applyTextStyleChange({
                fill,
                fontColor: fill.color
            });

            return;
        }

        applyTextStyleChange({ fill });
    }

    function openColorPicker(
        target: ColorTarget,
        fillType?: ColorFillType
    ) {
        if (!activeSlide) return;
        if (target === 'text' && !textObject) return;

        const fill = target === 'text'
            ? textFill
            : backgroundFill;

        if (fillType === 'gradient' && fill.type === 'solid') {
            applyColorFill(target, createGradient(fill.color));
        } else if (fillType === 'solid' && fill.type === 'gradient') {
            applyColorFill(target, {
                type: 'solid',
                color: fill.stops[0]?.color ?? '#000000'
            });
        } else if (
            target === 'background' &&
            fillType === 'solid' &&
            (
                activeSlide.background.type === 'image' ||
                activeSlide.background.type === 'none'
            )
        ) {
            applyColorFill(target, {
                type: 'solid',
                color: '#FFFFFF'
            });
        }

        setActiveColorTarget(target);
        setIsColorPickerOpen(true);
    }

    function handleColorChange(fill: ColorFill) {
        applyColorFill(activeColorTarget, fill);
    }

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