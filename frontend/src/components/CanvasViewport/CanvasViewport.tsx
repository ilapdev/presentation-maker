import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import styles from './CanvasViewport.module.css';

type CanvasViewportProps = {
    children: ReactNode;
    initialZoom?: number;
    minZoom?: number;
    maxZoom?: number;
    onZoomChange?: (zoom: number) => void;
};

const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;

function clamp(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value));
}

function CanvasViewport({
    children,
    initialZoom,
    minZoom = 10,
    maxZoom = 200,
    onZoomChange
}: CanvasViewportProps) {
    const viewportRef = useRef<HTMLDivElement>(null);
    const manualZoomRef = useRef(false);
    const zoomRef = useRef(initialZoom ?? 100);
    const callbackRef = useRef(onZoomChange);
    const [zoom, setZoom] = useState(initialZoom ?? 100);

    useEffect(() => {
        callbackRef.current = onZoomChange;
    }, [onZoomChange]);

    useEffect(() => {
        const viewport = viewportRef.current;

        if (!viewport) return;

        function updateZoom(value: number) {
            const next = clamp(value, minZoom, maxZoom);

            zoomRef.current = next;
            setZoom(next);
            callbackRef.current?.(next);
        }

        function fitCanvas() {
            if (!viewport || manualZoomRef.current) return;

            const availableWidth = Math.max(1, viewport.clientWidth - 24);
            const availableHeight = Math.max(1, viewport.clientHeight - 80);

            const fittedZoom = Math.min(
                availableWidth / CANVAS_WIDTH,
                availableHeight / CANVAS_HEIGHT
            ) * 100;

            updateZoom(Math.min(initialZoom ?? 100, fittedZoom));
        }

        function handleWheel(event: WheelEvent) {
            if (!event.ctrlKey) return;

            event.preventDefault();
            manualZoomRef.current = true;

            updateZoom(
                zoomRef.current * Math.exp(-event.deltaY * 0.002)
            );
        }

        const observer = new ResizeObserver(fitCanvas);

        observer.observe(viewport);
        viewport.addEventListener('wheel', handleWheel, {
            passive: false
        });

        fitCanvas();

        return () => {
            observer.disconnect();
            viewport.removeEventListener('wheel', handleWheel);
        };
    }, [initialZoom, minZoom, maxZoom]);

    return (
        <div className={styles.canvasViewport} ref={viewportRef}>
            <div
                className={styles.canvasScaled}
                style={{
                    width: CANVAS_WIDTH * zoom / 100,
                    height: CANVAS_HEIGHT * zoom / 100
                }}
            >
                <div
                    className={styles.canvasContent}
                    style={{ transform: `scale(${zoom / 100})` }}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}

export default CanvasViewport;