import { z } from 'zod';
import { ColorFillSchema } from './fill.js';

export const BaseObjectSchema = z.object({
    id: z.string(),
    x: z.number(),
    y: z.number(),
    height: z.number(),
    width: z.number(),
    opacity: z.number().optional()
});

export const FontBaseSchema = z.object({
    fontFamily: z.string(),
    fontSize: z.number(),
    fontColor: z.string(),
    imageFill: z.string().optional(),
    fill: ColorFillSchema.optional(),
    fontWeight: z.union([
        z.literal(300),
        z.literal(400),
        z.literal(500),
        z.literal(600),
        z.literal(700),
        z.literal(800)
    ]).optional(),
    fontStyle: z.enum(['normal', 'italic']).optional(),
    underline: z.boolean().optional(),
    strikethrough: z.boolean().optional(),
    lineHeight: z.number().optional(),
    letterSpacing: z.number().optional()
});

export const TextObjectSchema = BaseObjectSchema.extend({
    ...FontBaseSchema.shape,
    type: z.literal('text'),
    content: z.string().optional(),
    textAlign: z.enum(['left', 'center', 'right']).optional(),
    listType: z.enum(['none', 'bullet', 'number']).optional()
});

export const ImageObjectSchema = BaseObjectSchema.extend({
    type: z.literal('image'),
    imageUrl: z.string(),
    isPlaceholder: z.boolean().optional()
});

export const SlideObjectSchema = z.discriminatedUnion('type', [
    TextObjectSchema,
    ImageObjectSchema
]);