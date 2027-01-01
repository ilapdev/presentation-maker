import { useEffect, useState } from 'react';

import type { TextObject } from '../../../../types/objects';
import type { TextStyleChanges } from '../../../../functions/objects';

import {
    changeFontSize,
    changeTextPreset
} from '../textPropertyHandlers';

const fontWeights = [
    { name: 'Light', value: 300 },
    { name: 'Regular', value: 400 },
    { name: 'Medium', value: 500 },
    { name: 'Semi Bold', value: 600 },
    { name: 'Bold', value: 700 },
    { name: 'Extra Bold', value: 800 }
] as const;

const textPresets = [
    { name: 'Title', fontSize: 48, fontWeight: 700 },
    { name: 'Subtitle', fontSize: 32, fontWeight: 500 },
    { name: 'Body', fontSize: 24, fontWeight: 400 },
    { name: 'Caption', fontSize: 14, fontWeight: 400 }
] as const;

function useTextProperties(
    textObject: TextObject,
    onStyleChange: (changes: TextStyleChanges) => void
) {
    const fontSize = textObject.fontSize;
    const fontWeight = textObject.fontWeight ?? 400;

    const [fontSizeInput, setFontSizeInput] = useState(
        String(fontSize)
    );

    useEffect(() => {
        setFontSizeInput(String(fontSize));
    }, [textObject.id, fontSize]);

    const selectedWeight = fontWeights.find(
        weight => weight.value === fontWeight
    );

    const selectedPreset = textPresets.find(
        preset =>
            preset.fontSize === fontSize &&
            preset.fontWeight === fontWeight
    );

    const weightName = selectedWeight?.name ?? 'Regular';
    const presetName = selectedPreset?.name ?? 'Custom';

    const weightNames = fontWeights.map(weight => weight.name);
    const presetNames = textPresets.map(preset => preset.name);

    function handleFontSizeChange(value: string) {
        setFontSizeInput(value);

        if (!value.trim()) return;

        changeFontSize(Number(value), onStyleChange);
    }

    function resetFontSizeInput() {
        setFontSizeInput(String(fontSize));
    }

    function handleFontWeightChange(name: string) {
        const selectedWeight = fontWeights.find(
            weight => weight.name === name
        );

        if (!selectedWeight) return;

        onStyleChange({
            fontWeight: selectedWeight.value
        });
    }

    function handleTextPresetChange(name: string) {
        changeTextPreset(name, onStyleChange);
    }

    return {
        fontSizeInput,
        weightName,
        presetName,
        weightNames,
        presetNames,
        handleFontSizeChange,
        resetFontSizeInput,
        handleFontWeightChange,
        handleTextPresetChange
    };
}

export default useTextProperties;