import type { z } from 'zod';
import type {
    TextObjectSchema,
    ImageObjectSchema,
    SlideObjectSchema
} from '../schemas/objects.js';

type TextObject = z.infer<typeof TextObjectSchema>;
type ImageObject = z.infer<typeof ImageObjectSchema>;
type SlideObject = z.infer<typeof SlideObjectSchema>;

export type {
    TextObject,
    ImageObject,
    SlideObject
};