import styles from './PreviewOverlay.module.css';
import SlidePreview from '../SlidePreview/SlidePreview';
import { useEffect, useState, useCallback } from 'react';
import Button from '../Button/Button';
import ExportInPdf from '../ExportInPdf/ExportInPdf';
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
import ShareButton from '../ShareButton/ShareButton';

type PreviewOverlayProps = {
    handleExportPdf: () => void;
    onExit?: () => void;
};

function PreviewOverlay({
    handleExportPdf,
    onExit
}: PreviewOverlayProps) {
    const dispatch = useAppDispatch();

    const presentation = useAppSelector(getPresentation);
    const activeSlide = useAppSelector(getActiveSlide);
    const activeSlideIndex = useAppSelector(getActiveSlideIndex);

    const totalSlides = presentation?.slides.length ?? 0;

    const [scale, setScale] = useState(1);

    const onClose = useCallback(() => {
        dispatch(setPreviewMode(false));

        if (onExit) onExit();
    }, [dispatch, onExit]);

    const onChangeSlide = useCallback((index: number) => {
        const slide = presentation?.slides[index];

        if (slide) {
            dispatch(setActiveSlide(slide.id));
        }
    }, [presentation, dispatch]);

    function restartPreview() {
        onChangeSlide(0);
    }

    useEffect(() => {
        function handleResize() {
            const SLIDE_WIDTH = 960;
            const SLIDE_HEIGHT = 540;

            const availableWidth = window.innerWidth;
            const availableHeight = window.innerHeight;

            const scaleX = availableWidth / SLIDE_WIDTH;
            const scaleY = availableHeight / SLIDE_HEIGHT;

            setScale(Math.min(scaleX, scaleY));
        }

        handleResize();

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            const target = event.target;

            if (
                target instanceof HTMLElement &&
                (
                    target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.isContentEditable
                )
            ) {
                return;
            }

            if (event.key === 'ArrowLeft') {
                event.preventDefault();

                if (activeSlideIndex > 0) {
                    onChangeSlide(activeSlideIndex - 1);
                }
            }

            if (
                event.key === 'ArrowRight' ||
                event.key === ' '
            ) {
                event.preventDefault();

                if (activeSlideIndex < totalSlides - 1) {
                    onChangeSlide(activeSlideIndex + 1);
                }
            }

            if (event.key === 'Escape') {
                onClose();
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [activeSlideIndex, totalSlides, onClose, onChangeSlide]);

    if (!presentation || !activeSlide) {
        return (
            <div className={styles.emptyPreview}>
                <p>Слайдов в презентации нет!</p>

                <Button
                    text="Закрыть"
                    onClick={onClose}
                />
            </div>
        );
    }

    return (
        <div className={styles.overlay}>
            <div className={styles.headerZone}>
                <header className={styles.header}>
                    <div className={styles.headerLeft}>
                        <span className={styles.presentationName}>
                            {presentation.name || 'Untitled'}
                        </span>
                    </div>

                    <div className={styles.headerRight}>
                        <Button
                            className={styles.export}
                            text="Export"
                            onClick={handleExportPdf}
                        />

                        <ShareButton
                            id={presentation.id}
                            className={styles.shareButton}
                        />
                    </div>
                </header>
            </div>

            <main className={styles.slideContainer}>
                <div
                    className={styles.previewArea}
                    style={{ transform: `scale(${scale})` }}
                >
                    <SlidePreview
                        size="large-preview"
                        readOnly={true}
                        slide={activeSlide}
                        selectedObjectId={[]}
                    />
                </div>
            </main>

            <div className={styles.footerZone}>
                <div className={styles.footer}>
                    <div className={styles.slideCounter}>
                        {activeSlideIndex + 1}/{totalSlides}
                    </div>

                    <Button
                        className={styles.restartButton}
                        onClick={restartPreview}
                        text="Restart"
                    />

                    <Button
                        className={styles.restartButton}
                        onClick={onClose}
                        text="Exit"
                    />
                </div>
            </div>

            <ExportInPdf currentPresentation={presentation} />
        </div>
    );
}

export default PreviewOverlay;