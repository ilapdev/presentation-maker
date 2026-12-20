import type { SlideObject } from '../types/objects';

export type ResizeBounds = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type ResizeResult = ResizeBounds & {
    scaleX: number;
    scaleY: number;
};

const SLIDE_WIDTH = 960;
const SLIDE_HEIGHT = 540;

export function calculateResize(
    bounds: ResizeBounds,
    deltaX: number,
    deltaY: number,
    direction = 'se',
    proportional = false
): ResizeResult {
    const left = direction.includes('w');
    const top = direction.includes('n');
    const horizontal = left || direction.includes('e');
    const vertical = top || direction.includes('s');
    const maxWidth = left ? bounds.x + bounds.width : SLIDE_WIDTH - bounds.x;
    const maxHeight = top ? bounds.y + bounds.height : SLIDE_HEIGHT - bounds.y;
    const dx = left ? -deltaX : deltaX;
    const dy = top ? -deltaY : deltaY;

    let width = horizontal
        ? Math.max(30, Math.min(maxWidth, bounds.width + dx))
        : bounds.width;
    let height = vertical
        ? Math.max(30, Math.min(maxHeight, bounds.height + dy))
        : bounds.height;

    if (proportional && horizontal && vertical) {
        const change = (dx * bounds.width + dy * bounds.height) /
            (bounds.width ** 2 + bounds.height ** 2);
        const minimum = 30 / Math.min(bounds.width, bounds.height);
        const maximum = Math.min(maxWidth / bounds.width, maxHeight / bounds.height);
        const scale = Math.max(minimum, Math.min(maximum, 1 + change));
        width = bounds.width * scale;
        height = bounds.height * scale;
    }

    return {
        x: left ? bounds.x + bounds.width - width : bounds.x,
        y: top ? bounds.y + bounds.height - height : bounds.y,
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
    scaleY: number,
    origin = bounds
): SlideObject {
    const x = origin.x + (object.x - bounds.x) * scaleX;

    const y = origin.y + (object.y - bounds.y) * scaleY;

    const width = Math.max(30, object.width * scaleX);
    const height = Math.max(30, object.height * scaleY);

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
            result.scaleY,
            result
        );

        element.style.left = `${resizedObject.x}px`;
        element.style.top = `${resizedObject.y}px`;
        element.style.width = `${resizedObject.width}px`;
        if (object.type === 'text') {
            element.style.minHeight = resizedObject.height + 'px';
        } else {
            element.style.height = resizedObject.height + 'px';
        }

    });

    const frame = container.querySelector<HTMLElement>(
        '[data-selection-frame]'
    );

    if (frame) {
        frame.style.left = `${result.x}px`;
        frame.style.top = `${result.y}px`;
        frame.style.width = `${result.width}px`;
        frame.style.height = `${result.height}px`;
    }
}
export function fitTextHeight(
    container: HTMLElement,
    objects: SlideObject[],
    bounds: ResizeBounds,
    result: ResizeResult,
    direction: string
): ResizeResult {
    let scale = result.scaleY;

    for (const object of objects) {
        if (object.type !== 'text') continue;

        const node = container.querySelector<HTMLElement>(
            `[data-object-id="${CSS.escape(object.id)}"]`
        );
        if (!node || !object.height) continue;

        node.style.width = Math.max(30, object.width * result.scaleX) + 'px';
        node.style.minHeight = '0px';
        const minimum = Math.ceil(node.offsetHeight);
        scale = Math.max(scale, minimum / object.height);
    }

    if (scale === result.scaleY) return result;

    const height = bounds.height * scale;
    const y = direction.includes('n')
        ? bounds.y + bounds.height - height
        : bounds.y;

    return { ...result, height, y, scaleY: scale };
}
