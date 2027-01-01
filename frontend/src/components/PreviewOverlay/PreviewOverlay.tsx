import { useCallback } from 'react';

import SlidePreview from '../SlidePreview/SlidePreview';
import Button from '../Button/Button';
import ShareButton from '../ShareButton/ShareButton';

import { useAppDispatch, useAppSelector } from '../../store/hooks';

import {
    setPreviewMode,
    setActiveSlide
} from '../../store/slices/presentationSlice';

import {
    getPresentation,
    getActiveSlide,
    getActiveSlideIndex
} from '../../store/slices/selectors';

import {
    CANVAS_WIDTH,
    CANVAS_HEIGHT
} from '../../domain/canvas';

import usePreviewScale from './hooks/usePreviewScale';
import usePreviewKeys from './hooks/usePreviewKeys';

import styles from './PreviewOverlay.module.css';

type PreviewOverlayProps = {
    handleExportPdf?: () => void;
    onExit?: () => void;
};

function PreviewOverlay({ onExit }: PreviewOverlayProps) {
    const dispatch = useAppDispatch();

    const presentation = useAppSelector(getPresentation);
    const activeSlide = useAppSelector(getActiveSlide);
    const activeSlideIndex = useAppSelector(getActiveSlideIndex);

    const scale = usePreviewScale();
    const totalSlides = presentation?.slides.length ?? 0;

    const closePreview = useCallback(() => {
        dispatch(setPreviewMode(false));
        onExit?.();
    }, [dispatch, onExit]);

    const changeSlide = useCallback((slideIndex: number) => {
        const slide = presentation?.slides[slideIndex];

        if (slide) {
            dispatch(setActiveSlide(slide.id));
        }
    }, [presentation, dispatch]);

    function handlePreviousSlide() {
        changeSlide(activeSlideIndex - 1);
    }

    function handleNextSlide() {
        changeSlide(activeSlideIndex + 1);
    }

    function restartPreview() {
        changeSlide(0);
    }

    usePreviewKeys({
        activeSlideIndex,
        totalSlides,
        onPrev: handlePreviousSlide,
        onNext: handleNextSlide,
        onClose: closePreview
    });

    if (!presentation || !activeSlide) {
        return (
            <div className={styles.emptyPreview}>
                <p>No slides in this presentation</p>

                <Button
                    className={styles.controlButton}
                    text="Close"
                    onClick={closePreview}
                />
            </div>
        );
    }

    return (
        <div className={styles.overlay}>
            <div className={styles.headerZone}>
                <header className={styles.header}>
                    <span className={styles.presentationName}>
                        {presentation.name || 'Untitled'}
                    </span>

                    <ShareButton
                        id={presentation.id}
                        className={styles.shareButton}
                    />
                </header>
            </div>

            <div className={styles.slideContainer}>
                <div
                    className={styles.previewArea}
                    style={{
                        width: CANVAS_WIDTH,
                        height: CANVAS_HEIGHT,
                        transform: `scale(${scale})`
                    }}
                >
                    <SlidePreview
                        size="large-preview"
                        readOnly
                        slide={activeSlide}
                        selectedObjectId={[]}
                    />
                </div>
            </div>

            <div className={styles.footerZone}>
                <footer className={styles.footer}>
                    <span
                        className={styles.slideCounter}
                        aria-label={`Slide ${activeSlideIndex + 1} of ${totalSlides}`}
                    >
                        {activeSlideIndex + 1}/{totalSlides}
                    </span>

                    <Button
                        className={styles.controlButton}
                        text="Restart"
                        title="Start from the first slide"
                        onClick={restartPreview}
                    />
                </footer>
            </div>
        </div>
    );
}

export default PreviewOverlay;