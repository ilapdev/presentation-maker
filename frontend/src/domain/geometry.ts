import {
    SLIDE_WIDTH,
    SLIDE_HEIGHT,
    DRAFT_MAX_WIDTH,
    DRAFT_MIN_HEIGHT,
    CURSOR_OFFSET
} from './constants';

export type Position = { x: number; y: number };

export function toSlidePoint(client: Position, rect: DOMRect): Position {
    const scaleX = rect.width / SLIDE_WIDTH;
    const scaleY = rect.height / SLIDE_HEIGHT;

    const x = (client.x + CURSOR_OFFSET.x - rect.left) / scaleX;
    const y = (client.y + CURSOR_OFFSET.y - rect.top) / scaleY;

    return {
        x: Math.max(0, Math.min(SLIDE_WIDTH - DRAFT_MAX_WIDTH, x)),
        y: Math.max(0, Math.min(SLIDE_HEIGHT - DRAFT_MIN_HEIGHT, y))
    };
}

export function draftWidth(x: number): number {
    return Math.min(DRAFT_MAX_WIDTH, SLIDE_WIDTH - x);
}