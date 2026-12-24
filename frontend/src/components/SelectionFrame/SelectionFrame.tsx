import { useLayoutEffect, useRef } from 'react';
import styles from './SelectionFrame.module.css';

type SelectionFrameProps = {
    selectedIds?: string[];
    x: number;
    y: number;
    width: number;
    height: number;
    onResizeMouseDown?: (
        event: React.MouseEvent<HTMLDivElement>
    ) => void;
};

function SelectionFrame({
    selectedIds,
    x,
    y,
    width,
    height,
    onResizeMouseDown
}: SelectionFrameProps) {
    const frameRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const frame = frameRef.current;
        const container = frame?.parentElement;

        if (!frame || !container || !selectedIds?.length) {
            return;
        }

        const texts = Array.from(
            container.querySelectorAll<HTMLElement>(
                '[data-text-object]'
            )
        ).filter(node =>
            selectedIds.includes(node.dataset.objectId ?? '')
        );

        if (texts.length === 0) return;

        function fitFrame() {
            if (!frame || frame.dataset.resizing) return;

            let bottom = y + height;

            for (const node of texts) {
                bottom = Math.max(
                    bottom,
                    parseFloat(node.style.top) + node.offsetHeight
                );
            }

            frame.style.height = `${bottom - y}px`;
        }

        fitFrame();

        const observer = new ResizeObserver(fitFrame);

        texts.forEach(node => {
            observer.observe(node);
        });

        return () => {
            observer.disconnect();
        };
    }, [selectedIds, y, height, width]);

    return (
        <div
            ref={frameRef}
            data-selection-frame
            className={styles.selectionFrame}
            style={{
                left: `${x}px`,
                top: `${y}px`,
                width: `${width}px`,
                height: `${height}px`
            }}
        >
            {['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map(direction => (
                <div
                    key={direction}
                    data-direction={direction}
                    className={styles.resizeHandle}
                    style={{
                        left: direction.includes('w')
                            ? 0
                            : direction.includes('e')
                                ? '100%'
                                : '50%',
                        top: direction.includes('n')
                            ? 0
                            : direction.includes('s')
                                ? '100%'
                                : '50%',
                        cursor: `${direction}-resize`
                    }}
                    onPointerDown={event => {
                        if (
                            onResizeMouseDown &&
                            event.button === 0 &&
                            event.isPrimary
                        ) {
                            event.currentTarget.setPointerCapture(
                                event.pointerId
                            );
                        }
                    }}
                    onMouseDown={onResizeMouseDown}
                    onClick={event => event.stopPropagation()}
                />
            ))}
        </div>
    );
}

export default SelectionFrame;