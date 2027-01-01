import { useEffect } from 'react';

export function usePreventBrowserZoom() {
    useEffect(() => {
        function handleWheel(event: WheelEvent) {
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            const isControlPressed = event.ctrlKey || event.metaKey;

            if (!isControlPressed) {
                return;
            }

            const isZoomKey =
                event.key === '+' ||
                event.key === '-' ||
                event.key === '=' ||
                event.key === '0';

            if (isZoomKey) {
                event.preventDefault();
            }
        }

        document.addEventListener('wheel', handleWheel, {
            passive: false
        });

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('wheel', handleWheel);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);
}