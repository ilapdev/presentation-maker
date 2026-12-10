import type {
    GradientFill,
    GradientStop
} from '../types/fill';
import type { Background } from '../types/slide';

import { generateId } from './generateId';
function createGradient(color = '#000000'): GradientFill {
    return {
        type: 'gradient',
        gradientType: 'linear',
        angle: 90,
        stops: [
            {
                id: generateId(),
                color: color,
                position: 0
            },
            {
                id: generateId(),
                color: color.toUpperCase() === '#FFFFFF'
                    ? '#000000'
                    : '#FFFFFF',
                position: 100
            }
        ]
    };
}

function getGradientCSS(
    gradient: GradientFill,
    isPreview = false
): string {
    const stops = [...gradient.stops]
        .sort((a, b) => a.position - b.position)
        .map(stop => `${stop.color} ${stop.position}%`)
        .join(', ');

    if (isPreview) {
        return `linear-gradient(90deg, ${stops})`;
    }

    if (gradient.gradientType === 'radial') {
        return `radial-gradient(circle, ${stops})`;
    }

    return `linear-gradient(${gradient.angle}deg, ${stops})`;
}

function updateGradientStop(
    gradient: GradientFill,
    id: string,
    changes: Partial<Omit<GradientStop, 'id'>>
): GradientFill {
    return {
        ...gradient,
        stops: gradient.stops.map(stop =>
            stop.id === id
                ? { ...stop, ...changes }
                : stop
        )
    };
}

function addGradientStop(
    gradient: GradientFill,
    position: number,
    color: string
): GradientFill {
    return {
        ...gradient,
        stops: [
            ...gradient.stops,
            {
                id: generateId(),
                position: position,
                color: color
            }
        ]
    };
}

function removeGradientStop(
    gradient: GradientFill,
    id: string
): GradientFill {
    if (gradient.stops.length <= 2) {
        return gradient;
    }

    return {
        ...gradient,
        stops: gradient.stops.filter(
            stop => stop.id !== id
        )
    };
}

function normalizeGradient(
    background: Extract<Background, { type: 'gradient' }>
): GradientFill {
    if ('stops' in background) {
        return background;
    }

    const colors = background.colors.length >= 2
        ? background.colors
        : [background.colors[0] ?? '#000000', '#FFFFFF'];

    return {
        type: 'gradient',
        gradientType: 'linear',
        angle: background.angle,
        stops: colors.map((color, index) => ({
            id: `stop-${index}`,
            color,
            position: index / (colors.length - 1) * 100
        }))
    };
}
export {
    createGradient,
    getGradientCSS,
    updateGradientStop,
    addGradientStop,
    removeGradientStop,
    normalizeGradient
};