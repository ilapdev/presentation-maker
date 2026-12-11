import { z } from 'zod';
import { SlideSchema } from './slide.js';

export const PresentationSchema = z.object({
    id: z.string(),
    name: z.string().min(1).max(200),
    slides: z.array(SlideSchema)
});