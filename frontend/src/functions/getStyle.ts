import type { CSSProperties } from 'react';
import type { Background } from '../types/slide';

import {
    getGradientCSS,
    normalizeGradient
} from './gradient';

function getStyle(background: Background): CSSProperties {
    switch (background.type) {
        case 'solid':
            return {
                backgroundColor: background.color
            };

        case 'gradient':
            return {
                backgroundImage: getGradientCSS(
                    normalizeGradient(background)
                )
            };

        case 'image':
            return {
                backgroundImage: `url(${background.src})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
            };

        default:
            return {
                backgroundColor: '#FFFFFF'
            };
    }
}

export default getStyle;