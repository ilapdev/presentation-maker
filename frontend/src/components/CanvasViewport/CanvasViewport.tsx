import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import {
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    DEFAULT_ZOOM,
    MIN_ZOOM,
    MAX_ZOOM,
    ZOOM_SPEED
} from '../../domain/canvas';

import styles from './CanvasViewport.module.css';

type CanvasViewportProps = {
    children: ReactNode;
    initialZoom?: number;
    minZoom?: number;
    maxZoom?: number;
    onZoomChange?: (zoom: number) => void;
};

const HORIZONTAL_PADDING = 24;
const VERTICAL_PADDING = 80;

function limitZoom(zoom: number, min: number, max: number) {
    return Math.min(max, Math.max(min, zoom));
}

function CanvasViewport({
    children,
    initialZoom,
    minZoom = MIN_ZOOM,
    maxZoom = MAX_ZOOM,
    onZoomChange
}: CanvasViewportProps) {
    const viewportRef = useRef<HTMLDivElement>(null);
    const isManualZoomRef = useRef(false);
    const zoomRef = useRef(initialZoom ?? DEFAULT_ZOOM);
    const onZoomChangeRef = useRef(onZoomChange);

    const [zoom, setZoom] = useState(initialZoom ?? DEFAULT_ZOOM);

    useEffect(() => {
        onZoomChangeRef.current = onZoomChange;
    }, [onZoomChange]);

    useEffect(() => {
        const viewport = viewportRef.current;

        if (!viewport) {
            return;
        }

        function updateZoom(value: number) {
            const nextZoom = limitZoom(value, minZoom, maxZoom);

            zoomRef.current = nextZoom;
            setZoom(nextZoom);
            onZoomChangeRef.current?.(nextZoom);
        }

        function fitCanvas() {
            if (!viewport || isManualZoomRef.current) {
                return;
            }

            const availableWidth = Math.max(
                1,
                viewport.clientWidth - HORIZONTAL_PADDING
            );

            const availableHeight = Math.max(
                1,
                viewport.clientHeight - VERTICAL_PADDING
            );

            const fittedZoom = Math.min(
                availableWidth / CANVAS_WIDTH,
                availableHeight / CANVAS_HEIGHT
            ) * 100;

            updateZoom(Math.min(initialZoom ?? DEFAULT_ZOOM, fittedZoom));
        }

        function handleWheel(event: WheelEvent) {
            if (!event.ctrlKey) {
                return;
            }

            event.preventDefault();

            isManualZoomRef.current = true;

            updateZoom(
                zoomRef.current * Math.exp(-event.deltaY * ZOOM_SPEED)
            );
        }

        const resizeObserver = new ResizeObserver(fitCanvas);

        resizeObserver.observe(viewport);

        viewport.addEventListener('wheel', handleWheel, {
            passive: false
        });

        fitCanvas();

        return () => {
            resizeObserver.disconnect();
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
                    style={{
                        width: CANVAS_WIDTH,
                        height: CANVAS_HEIGHT,
                        transform: `scale(${zoom / 100})`
                    }}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}

export default CanvasViewport;