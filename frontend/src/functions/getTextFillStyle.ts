import type { CSSProperties } from 'react';
import type { TextObject } from '../types/objects';
import { getGradientCSS } from './gradient';

function getTextFillStyle(object: TextObject): CSSProperties {
    const fill = object.fill;

    if (fill?.type === 'gradient') {
        return {
            backgroundImage: getGradientCSS(fill),
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
            caretColor: object.fontColor
        };
    }

    return {
        color: fill?.color ?? object.fontColor
    };
}

export default getTextFillStyle;