
import type { Slide } from '../types/slide.js';
import { createDefaultSlide } from '../functions/slide.js';
import { addTextObject } from '../functions/objects.js';

import { setSlideBackgroundColor } from '../functions/background.js';

export type SlideTemplate = {
    id: string;
    name: string;
    description: string;
    slide: Slide;
};
function createTemplate(
    id: string,
    name: string,
    description: string,
    objects: TextObject[]
): SlideTemplate {
    let slide = createDefaultSlide(name);

    slide = setSlideBackgroundColor(slide, '#ffffff');

    for (const object of objects) {
        slide = addTextObject(
            slide,
            object.content ?? '',
            object.x,
            object.y,
            object.width,
            object.height,
            object.fontFamily,
            object.fontSize,
            object.fontColor,
            object.fontWeight,
            object.textAlign
        );
    }

    return {
        id,
        name,
        description,
        slide
    };
}

export const slideTemplates: SlideTemplate[] = [

    // 1. Section title
    createTemplate(
        'section-title',
        'Section title',
        'Простой заголовок слева',
        [
            {
                content: 'Section title',
                x: 100, y: 220,
                width: 760, height: 100,
                fontSize: 48,
                fontWeight: 700
            }
        ]
    ),

    // 2. Section Title + Description
    createTemplate(
        'section-title-description',
        'Section Title',
        'Заголовок и описание слева',
        [
            {
                content: 'Section Title',
                x: 100, y: 205,
                width: 760, height: 65,
                fontSize: 40,
                fontWeight: 700
            },
            {
                content: 'Quick description about the section.',
                x: 100, y: 270,
                width: 760, height: 35,
                fontSize: 14,
                fontColor: '#555555',
                fontWeight: 400
            }
        ]
    ),

    // 3. Section Title — Centered
    createTemplate(
        'section-title-centered',
        'Section Title',
        'Заголовок и описание по центру',
        [
            {
                content: 'Section Title',
                x: 100, y: 205,
                width: 760, height: 65,
                fontSize: 40,
                fontWeight: 700,
                textAlign: 'center'
            },
            {
                content: 'Quick description about the section.',
                x: 100, y: 270,
                width: 760, height: 35,
                fontSize: 14,
                fontColor: '#555555',
                textAlign: 'center'
            }
        ]
    ),

    // 4. Section Title — Bottom
    createTemplate(
        'section-title-bottom',
        'Section Title',
        'Описание сверху, заголовок снизу',
        [
            {
                content: 'Quick description about the section.',
                x: 100, y: 345,
                width: 760, height: 30,
                fontSize: 14,
                fontColor: '#555555'
            },
            {
                content: 'Section Title',
                x: 100, y: 375,
                width: 760, height: 80,
                fontSize: 40,
                fontWeight: 700
            }
        ]
    ),

    // 5. Highlight
    createTemplate(
        'highlight',
        'Highlight',
        'Заголовок слева, описание справа',
        [
            {
                content: 'Highlight',
                x: 100, y: 235,
                width: 300, height: 55,
                fontSize: 22,
                fontWeight: 700
            },
            {
                content: 'Use this slide to highlight a single important idea, fact or message. Keep the explanation short and clear.',
                x: 500, y: 210,
                width: 350, height: 130,
                fontSize: 14,
                fontColor: '#555555'
            }
        ]
    ),

    // 6. Simple list — вертикальный список
    createTemplate(
        'simple-list-vertical',
        'Simple list',
        'Три пункта вертикально',
        [
            {
                content: 'Simple list',
                x: 70, y: 235,
                width: 270, height: 55,
                fontSize: 24,
                fontWeight: 700
            },

            {
                content: 'First thing',
                x: 390, y: 105,
                width: 420, height: 30,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'Short description about the first topic.',
                x: 390, y: 140,
                width: 420, height: 50,
                fontSize: 13,
                fontColor: '#555555'
            },

            {
                content: 'Second thing',
                x: 390, y: 225,
                width: 420, height: 30,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'Short description about the second topic.',
                x: 390, y: 260,
                width: 420, height: 50,
                fontSize: 13,
                fontColor: '#555555'
            },

            {
                content: 'Third thing',
                x: 390, y: 345,
                width: 420, height: 30,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'Short description about the third topic.',
                x: 390, y: 380,
                width: 420, height: 50,
                fontSize: 13,
                fontColor: '#555555'
            }
        ]
    ),

    // 7. Two-columns — четыре блока
    createTemplate(
        'two-columns',
        'Two-columns',
        'Четыре блока в двух колонках',
        [
            {
                content: 'Two-columns',
                x: 70, y: 235,
                width: 240, height: 55,
                fontSize: 24,
                fontWeight: 700
            },

            {
                content: 'First thing',
                x: 350, y: 145,
                width: 220, height: 30,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 350, y: 180,
                width: 220, height: 60,
                fontSize: 13,
                fontColor: '#555555'
            },

            {
                content: 'Second thing',
                x: 610, y: 145,
                width: 220, height: 30,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 610, y: 180,
                width: 220, height: 60,
                fontSize: 13,
                fontColor: '#555555'
            },

            {
                content: 'Third thing',
                x: 350, y: 300,
                width: 220, height: 30,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 350, y: 335,
                width: 220, height: 60,
                fontSize: 13,
                fontColor: '#555555'
            },

            {
                content: 'Fourth thing',
                x: 610, y: 300,
                width: 220, height: 30,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 610, y: 335,
                width: 220, height: 60,
                fontSize: 13,
                fontColor: '#555555'
            }
        ]
    ),

    // 8. Simple list — три колонки
    createTemplate(
        'simple-list-three-columns',
        'Simple list',
        'Три горизонтальные колонки',
        [
            {
                content: 'Simple list',
                x: 70, y: 235,
                width: 220, height: 55,
                fontSize: 24,
                fontWeight: 700
            },

            {
                content: 'First thing',
                x: 320, y: 185,
                width: 170, height: 30,
                fontSize: 16,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 320, y: 220,
                width: 170, height: 90,
                fontSize: 13,
                fontColor: '#555555'
            },

            {
                content: 'Second thing',
                x: 530, y: 185,
                width: 170, height: 30,
                fontSize: 16,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 530, y: 220,
                width: 170, height: 90,
                fontSize: 13,
                fontColor: '#555555'
            },

            {
                content: 'Third thing',
                x: 740, y: 185,
                width: 170, height: 30,
                fontSize: 16,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 740, y: 220,
                width: 170, height: 90,
                fontSize: 13,
                fontColor: '#555555'
            }
        ]
    ),

    // 9. Simple list — четыре колонки
    createTemplate(
        'simple-list-four-columns',
        'Simple list',
        'Четыре горизонтальные колонки',
        [
            {
                content: 'Simple list',
                x: 70, y: 235,
                width: 190, height: 55,
                fontSize: 24,
                fontWeight: 700
            },

            {
                content: 'First thing',
                x: 280, y: 185,
                width: 135, height: 30,
                fontSize: 15,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 280, y: 220,
                width: 135, height: 100,
                fontSize: 12,
                fontColor: '#555555'
            },

            {
                content: 'Second thing',
                x: 440, y: 185,
                width: 135, height: 30,
                fontSize: 15,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 440, y: 220,
                width: 135, height: 100,
                fontSize: 12,
                fontColor: '#555555'
            },

            {
                content: 'Third thing',
                x: 600, y: 185,
                width: 135, height: 30,
                fontSize: 15,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 600, y: 220,
                width: 135, height: 100,
                fontSize: 12,
                fontColor: '#555555'
            },

            {
                content: 'Fourth thing',
                x: 760, y: 185,
                width: 135, height: 30,
                fontSize: 15,
                fontWeight: 700
            },
            {
                content: 'Short description about this topic.',
                x: 760, y: 220,
                width: 135, height: 100,
                fontSize: 12,
                fontColor: '#555555'
            }
        ]
    ),

    // 10. Principles — три смысловых блока
    createTemplate(
        'principles',
        'Principles',
        'Три принципа в отдельных колонках',
        [
            {
                content: 'Principles',
                x: 70, y: 75,
                width: 820, height: 55,
                fontSize: 32,
                fontWeight: 700
            },

            {
                content: 'Principle 1',
                x: 80, y: 190,
                width: 220, height: 35,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'This is what we believe.',
                x: 80, y: 370,
                width: 220, height: 60,
                fontSize: 14,
                fontWeight: 600
            },

            {
                content: 'Principle 2',
                x: 370, y: 190,
                width: 220, height: 35,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'This is how we make decisions.',
                x: 370, y: 370,
                width: 220, height: 60,
                fontSize: 14,
                fontWeight: 600
            },

            {
                content: 'Principle 3',
                x: 660, y: 190,
                width: 220, height: 35,
                fontSize: 17,
                fontWeight: 700
            },
            {
                content: 'And what we aim to achieve.',
                x: 660, y: 370,
                width: 220, height: 60,
                fontSize: 14,
                fontWeight: 600
            }
        ]
    )
];
