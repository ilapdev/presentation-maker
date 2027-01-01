import { useCallback, useState } from 'react';
import type { MouseEvent } from 'react';

import { useAppDispatch, useAppSelector } from '../../../store/hooks';

import {
    setActiveSlide,
    duplicateSlide,
    removeSlides
} from '../../../store/slices/presentationSlice';

import { getPresentation } from '../../../store/slices/selectors';

type SlideMenuState = {
    slideId: string;
    x: number;
    y: number;
};

function useSlideMenu() {
    const dispatch = useAppDispatch();
    const presentation = useAppSelector(getPresentation);

    const [slideMenu, setSlideMenu] =
        useState<SlideMenuState | null>(null);

    const closeSlideMenu = useCallback(() => {
        setSlideMenu(null);
    }, []);

    function openSlideMenu(
        event: MouseEvent<HTMLDivElement>,
        slideId: string
    ) {
        event.preventDefault();
        event.stopPropagation();

        event.currentTarget.focus();

        dispatch(setActiveSlide(slideId));

        setSlideMenu({
            slideId,
            x: event.clientX,
            y: event.clientY
        });
    }

    function handleDuplicateSlide() {
        if (!slideMenu || !presentation) return;

        dispatch(duplicateSlide(slideMenu.slideId));

        closeSlideMenu();
    }

    function handleDeleteSlide() {
        if (!slideMenu || !presentation) return;
        if (presentation.slides.length <= 1) return;

        const slides = presentation.slides;

        const slideIndex = slides.findIndex(
            slide => slide.id === slideMenu.slideId
        );

        if (slideIndex === -1) {
            closeSlideMenu();

            return;
        }

        const nextSlide =
            slides[slideIndex + 1] ??
            slides[slideIndex - 1];

        dispatch(removeSlides([slideMenu.slideId]));

        if (nextSlide) {
            dispatch(setActiveSlide(nextSlide.id));
        }

        closeSlideMenu();
    }

    return {
        slideMenu,
        openSlideMenu,
        closeSlideMenu,
        handleDuplicateSlide,
        handleDeleteSlide
    };
}

export default useSlideMenu;