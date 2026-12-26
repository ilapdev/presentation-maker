import { useEffect } from 'react';

type UsePreviewKeysOptions = {
    activeSlideIndex: number;
    totalSlides: number;
    onPrev: () => void;
    onNext: () => void;
    onClose: () => void;
};

function usePreviewKeys({
    activeSlideIndex,
    totalSlides,
    onPrev,
    onNext,
    onClose
}: UsePreviewKeysOptions): void {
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
                    onPrev();
                }
            }

            if (
                event.key === 'ArrowRight' ||
                event.key === ' '
            ) {
                event.preventDefault();

                if (activeSlideIndex < totalSlides - 1) {
                    onNext();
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
    }, [activeSlideIndex, totalSlides, onPrev, onNext, onClose]);
}

export default usePreviewKeys;
