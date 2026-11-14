import type { SlideObject } from '../types/objects';

type SelectionBounds = {
    x: number;
    y: number;
    width: number;
    height: number;
};

function getSelectionBounds(
    objects: SlideObject[],
    selectedObjectId: string[]
): SelectionBounds | null {
    const selectedObjects = objects.filter((object) =>
        selectedObjectId.includes(object.id)
    );

    if (selectedObjects.length === 0) {
        return null;
    }

    const minX = Math.min(
        ...selectedObjects.map((object) => object.x)
    );

    const minY = Math.min(
        ...selectedObjects.map((object) => object.y)
    );

    const maxX = Math.max(
        ...selectedObjects.map((object) => object.x + object.width)
    );

    const maxY = Math.max(
        ...selectedObjects.map((object) => object.y + object.height)
    );

    return {
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY
    };
}

export default getSelectionBounds;
