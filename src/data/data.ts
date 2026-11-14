import type { Presentation } from "../types/presentation.js";
import { createPresentation } from "../functions/presentation.js";
import { addTextObject } from "../functions/objects.js";
import { setSlideBackgroundColor } from "../functions/background.js";

function createTestPresentation(): Presentation {
    let presentation = createPresentation('Моя тестовая презентация');
    let slideOne = presentation.slides[0]!;
    slideOne = setSlideBackgroundColor(slideOne, '#ffffff');
    
    slideOne = addTextObject(
        slideOne,
        'Slide Deck Title',
        100, 220, 760, 65,
        'Inter', 48, '#000000',
        600, 'left'
    );

    slideOne = addTextObject(
        slideOne,
        'This is a short description about the presentation.',
        100, 290, 760, 30,
        'Inter', 14, '#666666',
        400, 'left'
    );

    presentation.slides[0] = slideOne;
    return presentation;
}

export {
    createTestPresentation
};