import type { Slide } from '../types/slide';
import type { TextObject, ImageObject } from '../types/objects';

import { createDefaultSlide } from '../functions/slide';
import { generateId } from '../functions/generateId';
import { setSlideBackgroundColor } from '../functions/background';

export type SlideTemplate = {
    id: string;
    name: string;
    description: string;
    slide: Slide;
};

type TemplateText = Partial<Omit<TextObject, 'id' | 'type'>> & {
    content: string;
    x: number;
    y: number;
    width: number;
    height: number;
};

type TemplateImage = Pick<
    ImageObject,
    'x' | 'y' | 'width' | 'height'
>;

function createTemplateText(text: TemplateText): TextObject {
    return {
        id: generateId(),
        type: 'text',
        fontFamily: 'Inter',
        fontSize: 18,
        fontColor: '#171717',
        fontWeight: 400,
        fontStyle: 'normal',
        textAlign: 'left',
        listType: 'none',
        lineHeight: 120,
        letterSpacing: 0,
        underline: false,
        strikethrough: false,
        opacity: 1,
        ...text
    };
}

function createImagePlaceholder(image: TemplateImage): ImageObject {
    return {
        id: generateId(),
        type: 'image',
        imageUrl: '',
        isPlaceholder: true,
        opacity: 1,
        ...image
    };
}

function createTemplate(
    id: string,
    name: string,
    description: string,
    texts: TemplateText[],
    images: TemplateImage[] = []
): SlideTemplate {
    const slide = setSlideBackgroundColor(
        createDefaultSlide(name),
        '#ffffff'
    );

    return {
        id,
        name,
        description,
        slide: {
            ...slide,
            objects: [
                ...images.map(createImagePlaceholder),
                ...texts.map(createTemplateText)
            ]
        }
    };
}

function createTextBlock(
    title: string,
    description: string,
    x: number,
    y: number,
    width: number,
    titleSize = 20,
    descriptionSize = 16
): TemplateText[] {
    return [
        {
            content: title,
            x,
            y,
            width,
            height: 40,
            fontSize: titleSize,
            fontWeight: 700,
            lineHeight: 110
        },
        {
            content: description,
            x,
            y: y + 40,
            width,
            height: 100,
            fontSize: descriptionSize,
            lineHeight: 120
        }
    ];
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
                y: 218,
                width: 832,
                height: 70,
                fontSize: 48,
                fontWeight: 700,
                lineHeight: 110
            },
            {
                content: 'This is just the beginning of something big.',
                x: 64,
                y: 288,
                width: 832,
                height: 40,
                fontSize: 16,
                lineHeight: 120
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
                fontWeight: 700,
                lineHeight: 110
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
                y: 218,
                width: 832,
                height: 70,
                fontSize: 48,
                fontWeight: 700,
                lineHeight: 110
            },
            {
                content: 'Quick description about the section.',
                x: 64,
                y: 288,
                width: 832,
                height: 40,
                fontSize: 16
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
                y: 218,
                width: 832,
                height: 70,
                fontSize: 48,
                fontWeight: 700,
                lineHeight: 110,
                textAlign: 'center'
            },
            {
                content: 'Quick description about the section.',
                x: 64,
                y: 288,
                width: 832,
                height: 40,
                fontSize: 16,
                textAlign: 'center'
            }
        ]
    ),

    createTemplate(
        'section-title-bottom',
        'Section Title',
        'Заголовок в нижней части слайда',
        [
            {
                content: 'Quick description about the section.',
                x: 64,
                y: 370,
                width: 832,
                height: 36,
                fontSize: 16
            },
            {
                content: 'Section Title',
                x: 64,
                y: 408,
                width: 832,
                height: 75,
                fontSize: 48,
                fontWeight: 700,
                lineHeight: 110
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
                width: 340,
                height: 55,
                fontSize: 28,
                fontWeight: 700
            },
            {
                content:
                    'Use this slide to highlight a single important idea, ' +
                    'fact or message. Keep the explanation short and clear.',
                x: 480,
                y: 213,
                width: 380,
                height: 130,
                fontSize: 18,
                lineHeight: 120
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
                fontSize: 22,
                fontWeight: 700
            },

            ...[
                'First thing',
                'Second thing',
                'Third thing'
            ].flatMap((title, index) =>
                createTextBlock(
                    title,
                    'Short description about this topic.',
                    480,
                    130 + index * 100,
                    400,
                    18,
                    14
                ).map((text, textIndex) => ({
                    ...text,
                    height: textIndex === 0 ? 40 : 60
                }))
            )
        ]
    ),

    createTemplate(
        'two-columns',
        'Two columns',
        'Четыре блока в двух колонках',
        [
            {
                content: 'Two columns',
                x: 64,
                y: 240,
                width: 260,
                height: 60,
                fontSize: 22,
                fontWeight: 700
            },

            ...[
                'First thing',
                'Second thing',
                'Third thing',
                'Fourth thing'
            ].flatMap((title, index) =>
                createTextBlock(
                    title,
                    'Short description about this topic.',
                    350 + (index % 2) * 280,
                    160 + Math.floor(index / 2) * 120,
                    250,
                    18,
                    14
                ).map((text, textIndex) => ({
                    ...text,
                    height: textIndex === 0 ? 40 : 80
                }))
            )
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
                y: 55,
                width: 832,
                height: 60,
                fontSize: 24,
                fontWeight: 700
            },

            ...[
                'First thing',
                'Second thing',
                'Third thing'
            ].flatMap((title, index) =>
                createTextBlock(
                    title,
                    'Short description about this topic. ' +
                    'Add a few details to explain the main idea.',
                    64 + index * 288,
                    215,
                    256,
                    18,
                    16
                )
            )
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
                y: 55,
                width: 832,
                height: 60,
                fontSize: 24,
                fontWeight: 700
            },

            ...[
                'First thing',
                'Second thing',
                'Third thing',
                'Fourth thing'
            ].flatMap((title, index) =>
                createTextBlock(
                    title,
                    'Short description about this topic.',
                    64 + index * 216,
                    215,
                    184,
                    18,
                    14
                )
            )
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
                y: 55,
                width: 832,
                height: 60,
                fontSize: 28,
                fontWeight: 700
            },

            ...[
                'This is what we believe.',
                'This is how we make decisions.',
                'And what we aim to achieve.'
            ].flatMap<TemplateText>((description, index) => {
                const x = 64 + index * 288;

                return [
                    {
                        content: `Principle ${index + 1}`,
                        x,
                        y: 145,
                        width: 256,
                        height: 40,
                        fontSize: 20,
                        fontWeight: 700
                    },
                    {
                        content: description,
                        x,
                        y: 380,
                        width: 256,
                        height: 100,
                        fontSize: 22,
                        fontWeight: 700,
                        lineHeight: 120
                    }
                ];
            })
        ]
    ),

    createTemplate(
        'text-image-right',
        'Text and image',
        'Текст слева, изображение справа',
        [
            {
                content: 'Tell the story',
                x: 56,
                y: 164,
                width: 368,
                height: 72,
                fontSize: 36,
                fontWeight: 700,
                lineHeight: 110
            },
            {
                content:
                    'Introduce the main idea and use the image ' +
                    'to show what makes it important.',
                x: 56,
                y: 248,
                width: 368,
                height: 112,
                fontSize: 18,
                lineHeight: 130
            }
        ],
        [
            {
                x: 464,
                y: 56,
                width: 440,
                height: 428
            }
        ]
    ),

    createTemplate(
        'image-left-text',
        'Image and text',
        'Изображение слева, текст справа',
        [
            {
                content: 'A closer look',
                x: 512,
                y: 164,
                width: 392,
                height: 72,
                fontSize: 36,
                fontWeight: 700,
                lineHeight: 110
            },
            {
                content:
                    'Show a useful detail, explain the context ' +
                    'and help the audience understand what to notice.',
                x: 512,
                y: 248,
                width: 392,
                height: 112,
                fontSize: 18,
                lineHeight: 130
            }
        ],
        [
            {
                x: 56,
                y: 56,
                width: 416,
                height: 428
            }
        ]
    ),

    createTemplate(
        'image-right-full-height',
        'Project overview',
        'Изображение на всю высоту справа',
        [
            {
                content: 'Project overview',
                x: 56,
                y: 56,
                width: 368,
                height: 72,
                fontSize: 34,
                fontWeight: 700,
                lineHeight: 110
            },
            {
                content:
                    'Describe the project, its purpose and the ' +
                    'main result you want to share.',
                x: 56,
                y: 372,
                width: 368,
                height: 112,
                fontSize: 18,
                lineHeight: 130
            }
        ],
        [
            {
                x: 480,
                y: 0,
                width: 480,
                height: 540
            }
        ]
    ),

    createTemplate(
        'image-with-caption',
        'Image with caption',
        'Большое изображение с подписью',
        [
            {
                content: 'Add a short caption that explains the image.',
                x: 56,
                y: 452,
                width: 848,
                height: 56,
                fontSize: 20,
                lineHeight: 120,
                textAlign: 'center'
            }
        ],
        [
            {
                x: 0,
                y: 0,
                width: 960,
                height: 436
            }
        ]
    ),

    createTemplate(
        'two-images-description',
        'Visual comparison',
        'Два изображения с описаниями',
        [
            {
                content: 'Visual comparison',
                x: 56,
                y: 32,
                width: 848,
                height: 56,
                fontSize: 30,
                fontWeight: 700,
                lineHeight: 110
            },

            ...[
                {
                    title: 'Before',
                    description:
                        'Explain the starting point and the ' +
                        'challenge that needed attention.'
                },
                {
                    title: 'After',
                    description:
                        'Describe the change and show what ' +
                        'improved in the final result.'
                }
            ].flatMap<TemplateText>((item, index) => {
                const x = 56 + index * 440;

                return [
                    {
                        content: item.title,
                        x,
                        y: 392,
                        width: 408,
                        height: 40,
                        fontSize: 20,
                        fontWeight: 700,
                        lineHeight: 110
                    },
                    {
                        content: item.description,
                        x,
                        y: 432,
                        width: 408,
                        height: 72,
                        fontSize: 16,
                        lineHeight: 130
                    }
                ];
            })
        ],
        [
            {
                x: 56,
                y: 112,
                width: 408,
                height: 264
            },
            {
                x: 496,
                y: 112,
                width: 408,
                height: 264
            }
        ]
    ),

    createTemplate(
        'three-images-description',
        'Three perspectives',
        'Три изображения с описаниями',
        [
            {
                content: 'Three perspectives',
                x: 56,
                y: 32,
                width: 848,
                height: 56,
                fontSize: 30,
                fontWeight: 700,
                lineHeight: 110
            },

            ...[
                {
                    title: 'Context',
                    description:
                        'Introduce the situation and explain ' +
                        'why it matters.'
                },
                {
                    title: 'Approach',
                    description:
                        'Show the idea or method used to ' +
                        'address the challenge.'
                },
                {
                    title: 'Result',
                    description:
                        'Highlight the outcome and the ' +
                        'main lesson learned.'
                }
            ].flatMap<TemplateText>((item, index) => {
                const x = 56 + index * 292;

                return [
                    {
                        content: item.title,
                        x,
                        y: 368,
                        width: 264,
                        height: 40,
                        fontSize: 20,
                        fontWeight: 700,
                        lineHeight: 110
                    },
                    {
                        content: item.description,
                        x,
                        y: 408,
                        width: 264,
                        height: 96,
                        fontSize: 16,
                        lineHeight: 130
                    }
                ];
            })
        ],
        [
            {
                x: 56,
                y: 112,
                width: 264,
                height: 240
            },
            {
                x: 348,
                y: 112,
                width: 264,
                height: 240
            },
            {
                x: 640,
                y: 112,
                width: 264,
                height: 240
            }
        ]
    )
];