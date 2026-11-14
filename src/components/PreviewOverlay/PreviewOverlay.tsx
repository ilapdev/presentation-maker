import styles from './PreviewOverlay.module.css';
import type { Presentation } from '../../types/presentation';
import SlidePreview from '../SlidePreview/SlidePreview';
import { useEffect, useState } from 'react';
import Button from '../Button/Button';
import ExportInPdf from '../ExportInPdf/ExportInPdf';

type PreviewOverlayProps = {
    presentation: Presentation;
    onClose: () => void;
    activeSlideIndex: number;
    onChangeSlide: (index: number) => void;
    handleExportPdf: () => void;
};

function PreviewOverlay({
    presentation,
    onClose,
    activeSlideIndex,
    onChangeSlide,
    handleExportPdf
}: PreviewOverlayProps) {
    const activeSlide = presentation.slides[activeSlideIndex];
    const totalSlides = presentation.slides.length;

    const [scale, setScale] = useState(1);

    function goToPreviousSlide() {
        if (activeSlideIndex > 0) {
            onChangeSlide(activeSlideIndex - 1);
        }
    }

    function goToNextSlide() {
        if (activeSlideIndex < totalSlides - 1) {
            onChangeSlide(activeSlideIndex + 1);
        }
    }

    function restartPreview() {
        onChangeSlide(0);
    }

    useEffect(() => {
        function handleResize() {
            const SLIDE_WIDTH = 960;
            const SLIDE_HEIGHT = 540;
            const HEADER_HEIGHT = 44;

            const availableWidth = window.innerWidth;
            const availableHeight = window.innerHeight - HEADER_HEIGHT;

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
            const target = event.target as HTMLElement;

            if (
                target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.isContentEditable
            ) {
                return;
            }

            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                goToPreviousSlide();
            }

            if (event.key === 'ArrowRight') {
                event.preventDefault();
                goToNextSlide();
            }

            if (event.key === 'Escape') {
                onClose();
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [activeSlideIndex, totalSlides, onClose]);

    if (!activeSlide) {
        return (
            <div className={styles.emptyPreview}>
                <p>Слайдов в презентации нет!</p>
                <button onClick={onClose}>Закрыть</button>
            </div>
        );
    }

    return (
        <div className={styles.overlay}>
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
                    <button className={styles.shareButton}>
                        Share
                    </button>
                </div>
            </header>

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

            <div className={styles.slideCounter}>
                {activeSlideIndex + 1}/{totalSlides}
            </div>

            <Button
                className={styles.restartButton}
                onClick={restartPreview}
                text='Restart'
            />
            <ExportInPdf currentPresentation={presentation}/>
        </div>
    );
}

export default PreviewOverlay;
