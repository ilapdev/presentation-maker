import { useEffect } from 'react';

export function usePreventBrowserZoom() {
    useEffect(() => {
        const handleWheel = (event: WheelEvent) => {
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (!event.ctrlKey && !event.metaKey) return;

            if (
                event.key === '+' ||
                event.key === '-' ||
                event.key === '=' ||
                event.key === '0'
            ) {
                event.preventDefault();
            }
        };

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