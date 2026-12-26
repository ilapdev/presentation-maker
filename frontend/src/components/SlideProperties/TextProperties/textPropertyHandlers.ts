import type { TextStyleChanges } from '../../../functions/objects';
import type { TextObject } from '../../../types/objects';

type OnStyleChange = (changes: TextStyleChanges) => void;

function changeFontSize(
    value: number,
    onStyleChange: OnStyleChange
) {
    if (!Number.isFinite(value)) return;
    if (value < 2 || value > 200) return;

    onStyleChange({
        fontSize: value
    });
}
function parsePercent(value: string): number {
    const text = value.replace('%', '').trim();

    return text === '' ? NaN : Number(text);
}

function changeLineHeight(value: string, onStyleChange: OnStyleChange) {
    const number = parsePercent(value);

    if (!Number.isFinite(number)) return;

    onStyleChange({
        lineHeight: Math.max(1, number)
    });
}

function changeLetterSpacing(value: string, onStyleChange: OnStyleChange) {
    const number = parsePercent(value);

    if (!Number.isFinite(number)) return;

    onStyleChange({
        letterSpacing: number
    });
}

function changeOpacity(value: string, onStyleChange: OnStyleChange) {
    const number = parsePercent(value);

    if (!Number.isFinite(number)) return;

    onStyleChange({
        opacity: Math.max(0, Math.min(100, number)) / 100
    });
}

function changeTextPreset(value: string, onStyleChange: OnStyleChange) {
    switch (value) {
        case 'Title':
            onStyleChange({ fontSize: 48, fontWeight: 700 });
            break;

        case 'Subtitle':
            onStyleChange({ fontSize: 32, fontWeight: 500 });
            break;

        case 'Body':
            onStyleChange({ fontSize: 24, fontWeight: 400 });
            break;

        case 'Caption':
            onStyleChange({ fontSize: 14, fontWeight: 400 });
            break;
    }
}

type ObjectAlignment =
    | 'left'
    | 'center'
    | 'right'
    | 'top'
    | 'middle'
    | 'bottom';

function alignObject(
    object: TextObject,
    alignment: ObjectAlignment,
    slideWidth: number,
    slideHeight: number,
    onStyleChange: OnStyleChange
) {
    switch (alignment) {
        case 'left':
            onStyleChange({ x: 0 });
            break;

        case 'center':
            onStyleChange({
                x: (slideWidth - object.width) / 2
            });
            break;

        case 'right':
            onStyleChange({
                x: slideWidth - object.width
            });
            break;

        case 'top':
            onStyleChange({ y: 0 });
            break;

        case 'middle':
            onStyleChange({
                y: (slideHeight - object.height) / 2
            });
            break;

        case 'bottom':
            onStyleChange({
                y: slideHeight - object.height
            });
            break;
    }
}

export {
    changeFontSize,
    changeLineHeight,
    changeLetterSpacing,
    changeOpacity,
    changeTextPreset,
    alignObject
};