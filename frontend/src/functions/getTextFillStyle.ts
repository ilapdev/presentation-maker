import type { CSSProperties } from 'react';
import type { TextObject } from '../types/objects';
import { getGradientCSS } from './gradient';

function getTextFillStyle(object: TextObject): CSSProperties {
    const fill = object.fill;

    if (object.imageFill || fill?.type === 'gradient') {
        return {
            backgroundImage: object.imageFill
                ? `url(${JSON.stringify(object.imageFill)})`
                : fill?.type === 'gradient' ? getGradientCSS(fill) : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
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