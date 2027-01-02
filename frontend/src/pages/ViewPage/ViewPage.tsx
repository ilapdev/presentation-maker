import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import Button from '../../components/Button/Button';
import Loader from '../../components/Loader/Loader';
import SlidePreview from '../../components/SlidePreview/SlidePreview';

import usePreviewKeys from '../../components/PreviewOverlay/hooks/usePreviewKeys';
import usePreviewScale from '../../components/PreviewOverlay/hooks/usePreviewScale';

import { loadPresentationView } from '../../services/view';
import { logout } from '../../services/auth';

import {
    CANVAS_WIDTH,
    CANVAS_HEIGHT
} from '../../domain/canvas';

import type { Presentation } from '../../types/presentation';

import styles from '../../components/PreviewOverlay/PreviewOverlay.module.css';
import pageStyles from './ViewPage.module.css';

function ViewPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [presentation, setPresentation] = useState<Presentation | null>(null);
    const [slideIndex, setSlideIndex] = useState(0);
    const [error, setError] = useState('');
    const [loadedId, setLoadedId] = useState('');

    const scale = usePreviewScale();
    const totalSlides = presentation?.slides.length ?? 0;

    function previousSlide() {
        setSlideIndex(index => Math.max(0, index - 1));
    }

    function nextSlide() {
        setSlideIndex(index =>
            Math.min(Math.max(0, totalSlides - 1), index + 1)
        );
    }

    function closeView() {
        navigate('/');
    }

    usePreviewKeys({
        activeSlideIndex: slideIndex,
        totalSlides,
        onPrev: previousSlide,
        onNext: nextSlide,
        onClose: closeView
    });

    useEffect(() => {
        if (!id) return;

        const controller = new AbortController();

        setError('');
        setLoadedId('');
        setPresentation(null);
        setSlideIndex(0);

        async function load() {
            try {
                const result = await loadPresentationView(
                    id!,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setPresentation(result);
                setLoadedId(id!);
            } catch (requestError) {
                if (controller.signal.aborted) return;

                if (
                    requestError instanceof Error &&
                    'status' in requestError &&
                    requestError.status === 401
                ) {
                    logout();

                    navigate('/login', {
                        replace: true,
                        state: {
                            from: {
                                pathname: `/view/${encodeURIComponent(id!)}`
                            }
                        }
                    });

                    return;
                }

                setError(
                    requestError instanceof Error
                        ? requestError.message
                        : 'Не удалось открыть презентацию.'
                );
            }
        }

        void load();

        return () => controller.abort();
    }, [id, navigate]);

    if (error) {
        return (
            <div className={pageStyles.container}>
                <p role="alert">{error}</p>
                <Link to="/">На главную</Link>
            </div>
        );
    }

    if (loadedId !== id || !presentation) {
        return <Loader />;
    }

    const slide = presentation.slides[slideIndex];

    if (!slide) {
        return (
            <div className={pageStyles.container}>
                <p>В презентации нет слайдов.</p>
                <Link to="/">На главную</Link>
            </div>
        );
    }

    return (
        <div className={styles.overlay}>
            <div className={styles.headerZone}>
                <header className={styles.header}>
                    <span className={styles.presentationName}>
                        {presentation.name}
                    </span>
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
                        slide={slide}
                        selectedObjectId={[]}
                    />
                </div>
            </div>

            <div className={styles.footerZone}>
                <footer className={styles.footer}>
                    <Button
                        className={styles.controlButton}
                        text="Назад"
                        disabled={slideIndex === 0}
                        onClick={previousSlide}
                    />

                    <span className={styles.slideCounter}>
                        {slideIndex + 1}/{totalSlides}
                    </span>

                    <Button
                        className={styles.controlButton}
                        text="Далее"
                        disabled={slideIndex === totalSlides - 1}
                        onClick={nextSlide}
                    />
                </footer>
            </div>
        </div>
    );
}

export default ViewPage;