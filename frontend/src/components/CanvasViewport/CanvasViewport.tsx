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

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function CanvasViewport({
    children,
    initialZoom = 108,
    minZoom = 100,
    maxZoom = 200,
    onZoomChange
}: CanvasViewportProps) {
    const [zoom, setZoom] = useState(() =>
        clamp(initialZoom, minZoom, maxZoom)
    );

    const viewportRef = useRef<HTMLDivElement | null>(null);
    const zoomRef = useRef(zoom);
    const onZoomChangeRef = useRef(onZoomChange);

    useEffect(() => {
        zoomRef.current = zoom;
    }, [zoom]);

    useEffect(() => {
        onZoomChangeRef.current = onZoomChange;
    }, [onZoomChange]);

    useEffect(() => {
        const canvas = viewportRef.current;

        if (!canvas) return;

        const handleWheel = (event: WheelEvent) => {
            if (!event.ctrlKey) return;

            event.preventDefault();

            const factor = Math.exp(-event.deltaY * 0.002);
            const next = Math.round(
                clamp(zoomRef.current * factor, minZoom, maxZoom)
            );

            if (next === zoomRef.current) return;

            zoomRef.current = next;
            setZoom(next);
            onZoomChangeRef.current?.(next);
        };

        canvas.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            canvas.removeEventListener('wheel', handleWheel);
        };
    }, [minZoom, maxZoom]);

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
