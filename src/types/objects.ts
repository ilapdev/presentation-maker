import type { ColorFill } from './fill.js';

type TextObject = FontBase & BaseObject & {
    type: 'text';
    content?: string;
    textAlign?: 'left' | 'center' | 'right';
    listType?: 'none' | 'bullet' | 'number';
};

type ImageObject = BaseObject & {
    type: 'image';
    imageUrl: string;
};

type FontBase = {
    fontFamily: string;
    fontSize: number;
    fontColor: string;
    fill?: ColorFill;
    fontWeight?: 300 | 400 | 500 | 600 | 700 | 800;
    fontStyle?: 'normal' | 'italic';
    underline?: boolean;
    strikethrough?: boolean;
    lineHeight?: number;
    letterSpacing?: number;
};

type BaseObject = {
    id: string;
    x: number;
    y: number;
    height: number;
    width: number;
    opacity?: number;
};

type SlideObject = TextObject | ImageObject;

export type { TextObject, ImageObject, SlideObject };