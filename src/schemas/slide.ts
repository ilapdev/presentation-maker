import { z } from 'zod';
import { SlideObjectSchema } from './objects.js';
import {
    SolidFillSchema,
    GradientFillSchema,
    ImageFillSchema
} from './fill.js';

export const GradientBackgroundSchema = z.object({
    type: z.literal('gradient'),
    colors: z.array(z.string()),
    angle: z.number()
});

export const NoneBackgroundSchema = z.object({
    type: z.literal('none')
});

export const BackgroundSchema = z.union([
    ImageFillSchema,
    SolidFillSchema,
    GradientBackgroundSchema,
    GradientFillSchema,
    NoneBackgroundSchema
]);

export const SlideSchema = z.object({
    id: z.string(),
    name: z.string(),
    background: BackgroundSchema,
    objects: z.array(SlideObjectSchema)
});