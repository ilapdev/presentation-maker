import { z } from 'zod';

export const GradientStopSchema = z.object({
    id: z.string(),
    color: z.string(),
    position: z.number()
});

export const SolidFillSchema = z.object({
    type: z.literal('solid'),
    color: z.string()
});

export const GradientFillSchema = z.object({
    type: z.literal('gradient'),
    gradientType: z.enum(['linear', 'radial']),
    stops: z.array(GradientStopSchema),
    angle: z.number()
});

export const ImageFillSchema = z.object({
    type: z.literal('image'),
    src: z.string()
});

export const ColorFillSchema = z.discriminatedUnion('type', [
    SolidFillSchema,
    GradientFillSchema
]);

export const FillSchema = z.discriminatedUnion('type', [
    SolidFillSchema,
    GradientFillSchema,
    ImageFillSchema
]);