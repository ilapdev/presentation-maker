import type { z } from 'zod';
import type {
    SlideSchema,
    BackgroundSchema
} from '../schemas/slide.js';

type Slide = z.infer<typeof SlideSchema>;
type Background = z.infer<typeof BackgroundSchema>;

export type {
    Slide,
    Background
};