import { useCallback } from 'react';
import styles from './PreviewOverlay.module.css';
import SlidePreview from '../SlidePreview/SlidePreview';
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
import usePreviewScale from './hooks/usePreviewScale';
import usePreviewKeys from './hooks/usePreviewKeys';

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
    const scale = usePreviewScale();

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

    const restartPreview = useCallback(() => {
        onChangeSlide(0);
    }, [onChangeSlide]);

    usePreviewKeys({
        activeSlideIndex,
        totalSlides,
        onPrev: () => onChangeSlide(activeSlideIndex - 1),
        onNext: () => onChangeSlide(activeSlideIndex + 1),
        onClose
    });

    if (!presentation || !activeSlide) {
        return (
            <div className={styles.emptyPreview}>
                <p>No slides in this presentation!</p>

                <Button
                    text="Close"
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

            <div className={styles.slideContainer}>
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
            </div>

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
