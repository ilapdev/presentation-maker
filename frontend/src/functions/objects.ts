import type { Slide } from '../types/slide.js';
import type { TextObject, ImageObject, SlideObject } from '../types/objects.js';
import  { generateId } from '../functions/generateId.js';

type SelectionBounds = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type TextStyleChanges = Partial<
    Omit<TextObject, 'id' | 'type' | 'content'>
>;

function addTextObject(
    slide: Slide,
    content: string,
    x: number,
    y: number,
    width: number,
    height: number,
    fontFamily: string,
    fontSize: number,
    fontColor: string,
    fontWeight: TextObject['fontWeight'] = 400,
    textAlign: TextObject['textAlign'] = 'left'
): Slide {
    const objectText: TextObject = {
        id: generateId(),
        type: 'text',
        content: content,
        x: x,
        y: y,
        width: width,
        height: height,
        fontFamily: fontFamily,
        fontSize: fontSize,
        fontColor: fontColor,
        fontWeight: fontWeight,
        textAlign: textAlign,
        fontStyle: 'normal',
        underline: false,
        strikethrough: false,
        lineHeight: 120,
        letterSpacing: 0,
        opacity: 1,
        listType: 'none',
    };

    return {
        ...slide,
        objects: [...slide.objects, objectText]
    };
}

function addImageObject(
    slide: Slide,
    imageUrl: string,
    x: number,
    y: number,
    width: number,
    height: number
): Slide {
    const objectImage: ImageObject = {
        id: generateId(),
        type: 'image',
        imageUrl: imageUrl,
        x: x,
        y: y,
        width: width,
        height: height
    }
    return {
        ...slide,
        objects: [...slide.objects, objectImage]
    };
}

function removeObject(slide: Slide, id: string): Slide {
    return {
        ...slide,
        objects: slide.objects.filter((object) => object.id !== id)
    }
}

function moveObject(slide: Slide, id: string, newX: number, newY: number): Slide {
    return {
        ...slide,
        objects: slide.objects.map((object) => {
            if(object.id === id) {
                return {
                    ...object,
                    x: newX,
                    y: newY
                };
            }
            return object;
        })
    }
}

function resizeObject(
        slide: Slide,
        id: string,
        newWidth: number,
        newHeight: number
    ): Slide {
    return {
        ...slide,
        objects: slide.objects.map((object) => {
            if (object.id !== id) {
                return object;
            }
            return {
                ...object,
                width: Math.max(30, newWidth),
                height: Math.max(30, newHeight)
            };
        })
    }
}



function resizeSelectedObjects(
    slide: Slide,
    selectedIds: string[],
    startBounds: SelectionBounds,
    newWidth: number,
    newHeight: number,
    newX = startBounds.x,
    newY = startBounds.y
): Slide {
    const scaleX = newWidth / startBounds.width;
    const scaleY = newHeight / startBounds.height;

    return {
        ...slide,
        objects: slide.objects.map((object: SlideObject) => {
            if (!selectedIds.includes(object.id)) {
                return object;
            }

            return {
                ...object,
                x: newX + (object.x - startBounds.x) * scaleX,
                y: newY + (object.y - startBounds.y) * scaleY,
                width: Math.max(30, object.width * scaleX),
                height: Math.max(30, object.height * scaleY)
            };
        })
    };
}



function updateTextObjectStyle(
    slide: Slide,
    id: string,
    changes: TextStyleChanges
): Slide {
    return {
        ...slide,
        objects: slide.objects.map((object) => {
            if (object.id === id && object.type === 'text') {
                return {
                    ...object,
                    ...changes
                };
            }

            return object;
        })
    };
}

function updateTextObjectContent(
    slide: Slide,
    id: string,
    content: string
): Slide {
    return {
        ...slide,
        objects: slide.objects.map((object) => {
            if (object.id === id && object.type === 'text') {
                return {
                    ...object,
                    content: content
                };
            }

            return object;
        })
    };
}

function formatTextList(
    content: string,
    listType: TextObject['listType']
): string {
    if (!listType || listType === 'none') {
        return content;
    }

    return content.split('\n').map((line, index) => {
        if (listType === 'bullet') {
            return `• ${line}`;
        }

        return `${index + 1}. ${line}`;
    }).join('\n');
}


export {
    addTextObject,
    addImageObject,
    removeObject,
    moveObject,
    resizeObject,
    resizeSelectedObjects,
    updateTextObjectStyle,
    updateTextObjectContent,
    formatTextList
};
