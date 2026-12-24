import { useState, useEffect, useRef } from 'react';
import styles from './CanvasViewport.module.css';

type CanvasViewportProps = {
    children: React.ReactNode;
    initialZoom?: number;
    minZoom?: number;
    maxZoom?: number;
    onZoomChange?: (zoom: number) => void;
};

const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;

function CanvasViewport({
    children,
    initialZoom = 108,
    minZoom = 100,
    maxZoom = 200,
    onZoomChange
}: CanvasViewportProps) {
    const [zoom, setZoom] = useState(initialZoom);
    const viewportRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const canvas = viewportRef.current;

        if (!canvas) return;

        const handleWheel = (event: WheelEvent) => {
            if (!event.ctrlKey) return;

            event.preventDefault();

            setZoom((prev) => {
                const next = event.deltaY < 0
                    ? prev + 5
                    : prev - 5;

                const result = Math.min(maxZoom, Math.max(minZoom, next));

                onZoomChange?.(result);
                return result;
            });
        };

        canvas.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            canvas.removeEventListener('wheel', handleWheel);
        };
    }, [minZoom, maxZoom, onZoomChange]);

    return (
        <div className={styles.canvasViewport} ref={viewportRef}>
            <div
                className={styles.canvasScaled}
                style={{
                    width: `${CANVAS_WIDTH * zoom / 100}px`,
                    height: `${CANVAS_HEIGHT * zoom / 100}px`
                }}
            >
                <div
                    style={{
                        position: 'relative',
                        width: `${CANVAS_WIDTH}px`,
                        height: `${CANVAS_HEIGHT}px`,
                        transform: `scale(${zoom / 100})`,
                        transformOrigin: 'top left'
                    }}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}

export default CanvasViewport;
