import type { SlideObject } from '../types/objects';

export type ResizeBounds = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type ResizeResult = {
    width: number;
    height: number;
    scaleX: number;
    scaleY: number;
};

const SLIDE_WIDTH = 960;
const SLIDE_HEIGHT = 540;

export function calculateResize(
    bounds: ResizeBounds,
    deltaX: number,
    deltaY: number
): ResizeResult {
    const maxWidth = SLIDE_WIDTH - bounds.x;
    const maxHeight = SLIDE_HEIGHT - bounds.y;

    const width = Math.min(
        maxWidth,
        Math.max(30, Math.round(bounds.width + deltaX))
    );

    const height = Math.min(
        maxHeight,
        Math.max(30, Math.round(bounds.height + deltaY))
    );

    return {
        width,
        height,
        scaleX: width / bounds.width,
        scaleY: height / bounds.height
    };
}

export function resizeObjectByScale(
    object: SlideObject,
    bounds: ResizeBounds,
    scaleX: number,
    scaleY: number
): SlideObject {
    const x = Math.round(
        bounds.x + (object.x - bounds.x) * scaleX
    );

    const y = Math.round(
        bounds.y + (object.y - bounds.y) * scaleY
    );

    const width = Math.max(30, Math.round(object.width * scaleX));
    const height = Math.max(30, Math.round(object.height * scaleY));

    if (object.type === 'text') {
        return {
            ...object,
            x,
            y,
            width,
            height,
            fontSize: Math.max(
                1,
                Math.round(object.fontSize * Math.min(scaleX, scaleY))
            )
        };
    }

    return {
        ...object,
        x,
        y,
        width,
        height
    };
}


export function updateResizePreview(
    container: HTMLDivElement,
    objects: SlideObject[],
    bounds: ResizeBounds,
    result: ResizeResult
): void {
    objects.forEach((object) => {
        const element = container.querySelector<HTMLElement>(
            `[data-object-id="${object.id}"]`
        );

        if (!element) return;

        const resizedObject = resizeObjectByScale(
            object,
            bounds,
            result.scaleX,
            result.scaleY
        );

        element.style.left = `${resizedObject.x}px`;
        element.style.top = `${resizedObject.y}px`;
        element.style.width = `${resizedObject.width}px`;
        element.style.height = `${resizedObject.height}px`;
        element.style.transform = 'none';

        if (resizedObject.type === 'text') {
            element.style.fontSize = `${resizedObject.fontSize}px`;
        }
    });

    const frame = container.querySelector<HTMLElement>(
        '[data-selection-frame]'
    );

    if (frame) {
        frame.style.left = `${bounds.x}px`;
        frame.style.top = `${bounds.y}px`;
        frame.style.width = `${result.width}px`;
        frame.style.height = `${result.height}px`;
    }
}