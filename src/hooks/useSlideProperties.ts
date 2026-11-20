import { useState } from 'react';
import type { Slide } from '../types/slide.js';
import type { TextObject } from '../types/objects.js';
import { useAppDispatch } from '../store/hooks.js';
import { updateTextObjectStyle } from '../store/slices/presentationSlice.js';

type ColorTarget = 'background' | 'text' | 0 | 1;

type UseSlidePropertiesProps = {
    slide: Slide;
    selectedObjectIds: string[];
    backgroundColorChange: (color: string) => void;
    setGradientColor?: (index: 0 | 1, color: string) => void;
    gradientColors: string[];
};

export function useSlideProperties({
    slide,
    selectedObjectIds,
    backgroundColorChange,
    setGradientColor,
    gradientColors
}: UseSlidePropertiesProps) {
    const dispatch = useAppDispatch();

    const selectedObject = slide.objects.find(
        object => selectedObjectIds.includes(object.id)
    );

    const textObject: TextObject | null =
        selectedObject?.type === 'text' ? selectedObject : null;

    const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
    const [activeColorTarget, setActiveColorTarget] =
        useState<ColorTarget>('background');

    const applyTextStyleChange = (
        changes: {
            fontFamily?: string;
            fontSize?: number;
            fontColor?: string;
        }
    ) => {
        if (!textObject) return;

        dispatch(updateTextObjectStyle({
            id: textObject.id,
            fontFamily: changes.fontFamily ?? textObject.fontFamily ?? 'Arial',
            fontSize: changes.fontSize ?? textObject.fontSize ?? 16,
            fontColor: changes.fontColor ?? textObject.fontColor ?? '#000000'
        }));
    };

    const openColorPicker = (target: ColorTarget) => {
        setActiveColorTarget(target);
        setIsColorPickerOpen(true);
    };

    const handleColorChange = (color: string) => {
        if (activeColorTarget === 'background') {
            backgroundColorChange(color);
        } else if (activeColorTarget === 'text') {
            applyTextStyleChange({ fontColor: color });
        } else {
            setGradientColor?.(activeColorTarget, color);
        }
    };

    const currentColor =
        activeColorTarget === 'text'
            ? textObject?.fontColor ?? '#000000'
            : activeColorTarget === 'background'
                ? slide.background.type === 'solid'
                    ? slide.background.color
                    : '#FFFFFF'
                : gradientColors[activeColorTarget] ?? '#000000';

    const colorPickerTitle =
        activeColorTarget === 'text'
            ? 'Color'
            : activeColorTarget === 'background'
                ? 'Color Background'
                : `Color ${activeColorTarget + 1}`;

    return {
        textObject,
        applyTextStyleChange,
        openColorPicker,
        handleColorChange,
        currentColor,
        colorPickerTitle,
        isColorPickerOpen,
        setIsColorPickerOpen
    };
}
