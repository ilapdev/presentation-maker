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

type TemplateText = {
    content: string;
    x: number;
    y: number;
    width: number;
    height: number;
    fontFamily?: string;
    fontSize?: number;
    fontColor?: string;
    fontWeight?: 300 | 400 | 500 | 600 | 700 | 800;
    textAlign?: 'left' | 'center' | 'right';
};

function createTemplate(
    id: string,
    name: string,
    description: string,
    objects: TemplateText[]
): SlideTemplate {
    let slide = createDefaultSlide(name);

    slide = setSlideBackgroundColor(slide, '#ffffff');

    for (const object of objects) {
        slide = addTextObject(
            slide,
            object.content,
            object.x,
            object.y,
            object.width,
            object.height,
            object.fontFamily ?? 'Inter',
            object.fontSize ?? 18,
            object.fontColor ?? '#171717',
            object.fontWeight ?? 400,
            object.textAlign ?? 'left'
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
    createTemplate(
        'deck-title',
        'Slide Deck Title',
        'Титульный слайд',
        [
            {
                content: 'Slide Deck Title',
                x: 64,
                y: 210,
                width: 832,
                height: 65,
                fontSize: 48,
                fontWeight: 700
            },
            {
                content: 'This is just the beginning of something big.',
                x: 64,
                y: 275,
                width: 832,
                height: 40,
                fontSize: 18
            }
        ]
    ),

    createTemplate(
        'section-title',
        'Section title',
        'Заголовок раздела',
        [
            {
                content: 'Section title',
                x: 64,
                y: 230,
                width: 832,
                height: 80,
                fontSize: 48,
                fontWeight: 700
            }
        ]
    ),

    createTemplate(
        'section-title-description',
        'Section Title',
        'Заголовок и описание',
        [
            {
                content: 'Section Title',
                x: 64,
                y: 215,
                width: 832,
                height: 65,
                fontSize: 48,
                fontWeight: 700
            },
            {
                content: 'Quick description about the section.',
                x: 64,
                y: 280,
                width: 832,
                height: 40,
                fontSize: 18
            }
        ]
    ),

    createTemplate(
        'section-title-centered',
        'Section Title',
        'Заголовок по центру',
        [
            {
                content: 'Section Title',
                x: 64,
                y: 215,
                width: 832,
                height: 65,
                fontSize: 48,
                fontWeight: 700,
                textAlign: 'center'
            },
            {
                content: 'Quick description about the section.',
                x: 64,
                y: 280,
                width: 832,
                height: 40,
                fontSize: 18,
                textAlign: 'center'
            }
        ]
    ),

    createTemplate(
        'section-title-bottom',
        'Section Title',
        'Заголовок в нижней части',
        [
            {
                content: 'Quick description about the section.',
                x: 64,
                y: 370,
                width: 832,
                height: 35,
                fontSize: 18
            },
            {
                content: 'Section Title',
                x: 64,
                y: 405,
                width: 832,
                height: 75,
                fontSize: 48,
                fontWeight: 700
            }
        ]
    ),

    createTemplate(
        'highlight',
        'Highlight',
        'Основная мысль',
        [
            {
                content: 'Highlight',
                x: 64,
                y: 240,
                width: 360,
                height: 60,
                fontSize: 32,
                fontWeight: 700
            },
            {
                content: 'Use this slide to highlight a single important idea, fact or message. Keep the explanation short and clear.',
                x: 480,
                y: 205,
                width: 380,
                height: 150,
                fontSize: 20
            }
        ]
    ),

    createTemplate(
        'simple-list-vertical',
        'Simple list',
        'Вертикальный список',
        [
            {
                content: 'Simple list',
                x: 64,
                y: 240,
                width: 340,
                height: 60,
                fontSize: 28,
                fontWeight: 700
            },
            ...[
                'First thing',
                'Second thing',
                'Third thing'
            ].flatMap<TemplateText>((title, index) => [
                {
                    content: title,
                    x: 480,
                    y: 120 + index * 110,
                    width: 400,
                    height: 32,
                    fontSize: 20,
                    fontWeight: 700
                },
                {
                    content: 'Short description about this topic.',
                    x: 480,
                    y: 152 + index * 110,
                    width: 400,
                    height: 60,
                    fontSize: 16
                }
            ])
        ]
    ),

    createTemplate(
        'two-columns',
        'Two-columns',
        'Четыре блока в двух колонках',
        [
            {
                content: 'Two-columns',
                x: 64,
                y: 240,
                width: 260,
                height: 60,
                fontSize: 28,
                fontWeight: 700
            },
            ...[
                'First thing',
                'Second thing',
                'Third thing',
                'Fourth thing'
            ].flatMap<TemplateText>((title, index) => [
                {
                    content: title,
                    x: 350 + (index % 2) * 280,
                    y: 150 + Math.floor(index / 2) * 130,
                    width: 250,
                    height: 32,
                    fontSize: 20,
                    fontWeight: 700
                },
                {
                    content: 'Short description about this topic.',
                    x: 350 + (index % 2) * 280,
                    y: 182 + Math.floor(index / 2) * 130,
                    width: 250,
                    height: 80,
                    fontSize: 16
                }
            ])
        ]
    ),

    createTemplate(
        'simple-list-three-columns',
        'Simple list',
        'Три колонки',
        [
            {
                content: 'Simple list',
                x: 64,
                y: 64,
                width: 832,
                height: 60,
                fontSize: 28,
                fontWeight: 700
            },
            ...[
                'First thing',
                'Second thing',
                'Third thing'
            ].flatMap<TemplateText>((title, index) => [
                {
                    content: title,
                    x: 64 + index * 288,
                    y: 220,
                    width: 256,
                    height: 35,
                    fontSize: 22,
                    fontWeight: 700
                },
                {
                    content: 'Short description about this topic. Add a few details to explain the main idea.',
                    x: 64 + index * 288,
                    y: 260,
                    width: 256,
                    height: 140,
                    fontSize: 18
                }
            ])
        ]
    ),

    createTemplate(
        'simple-list-four-columns',
        'Simple list',
        'Четыре колонки',
        [
            {
                content: 'Simple list',
                x: 64,
                y: 64,
                width: 832,
                height: 60,
                fontSize: 28,
                fontWeight: 700
            },
            ...[
                'First thing',
                'Second thing',
                'Third thing',
                'Fourth thing'
            ].flatMap<TemplateText>((title, index) => [
                {
                    content: title,
                    x: 64 + index * 216,
                    y: 220,
                    width: 184,
                    height: 35,
                    fontSize: 20,
                    fontWeight: 700
                },
                {
                    content: 'Short description about this topic.',
                    x: 64 + index * 216,
                    y: 260,
                    width: 184,
                    height: 120,
                    fontSize: 16
                }
            ])
        ]
    ),

    createTemplate(
        'principles',
        'Principles',
        'Три основных принципа',
        [
            {
                content: 'Principles',
                x: 64,
                y: 40,
                width: 832,
                height: 60,
                fontSize: 32,
                fontWeight: 700
            },
            ...[
                'This is what we believe.',
                'This is how we make decisions.',
                'And what we aim to achieve.'
            ].flatMap<TemplateText>((description, index) => [
                {
                    content: `Principle ${index + 1}`,
                    x: 64 + index * 288,
                    y: 130,
                    width: 256,
                    height: 40,
                    fontSize: 22,
                    fontWeight: 700
                },
                {
                    content: description,
                    x: 64 + index * 288,
                    y: 380,
                    width: 256,
                    height: 100,
                    fontSize: 24,
                    fontWeight: 700
                }
            ])
        ]
    )
];