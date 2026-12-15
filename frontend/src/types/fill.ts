import type { z } from 'zod';
import type {
    GradientStopSchema,
    SolidFillSchema,
    GradientFillSchema,
    ImageFillSchema,
    ColorFillSchema,
    FillSchema
} from '../schemas/fill.js';

type GradientStop = z.infer<typeof GradientStopSchema>;
type SolidFill = z.infer<typeof SolidFillSchema>;
type GradientFill = z.infer<typeof GradientFillSchema>;
type ImageFill = z.infer<typeof ImageFillSchema>;
type ColorFill = z.infer<typeof ColorFillSchema>;
type Fill = z.infer<typeof FillSchema>;

export type {
    GradientStop,
    SolidFill,
    GradientFill,
    ImageFill,
    ColorFill,
    Fill
};