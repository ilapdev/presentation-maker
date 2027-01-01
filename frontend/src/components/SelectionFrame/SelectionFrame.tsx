import type { MouseEvent, PointerEvent } from 'react';

import { useSelectionFrameHeight } from './hooks/useSelectionFrameHeight';

import styles from './SelectionFrame.module.css';

type SelectionFrameProps = {
    selectedIds?: string[];
    x: number;
    y: number;
    width: number;
    height: number;
    onResizeMouseDown?: (event: MouseEvent<HTMLDivElement>) => void;
};

const RESIZE_HANDLES = [
    { direction: 'nw', left: 0, top: 0 },
    { direction: 'n', left: '50%', top: 0 },
    { direction: 'ne', left: '100%', top: 0 },
    { direction: 'e', left: '100%', top: '50%' },
    { direction: 'se', left: '100%', top: '100%' },
    { direction: 's', left: '50%', top: '100%' },
    { direction: 'sw', left: 0, top: '100%' },
    { direction: 'w', left: 0, top: '50%' }
];

function SelectionFrame({
    selectedIds,
    x,
    y,
    width,
    height,
    onResizeMouseDown
}: SelectionFrameProps) {
    const frameRef = useSelectionFrameHeight({
        selectedIds,
        y,
        height
    });

    function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
        if (
            onResizeMouseDown &&
            event.button === 0 &&
            event.isPrimary
        ) {
            event.currentTarget.setPointerCapture(event.pointerId);
        }
    }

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
            {RESIZE_HANDLES.map(handle => (
                <div
                    key={handle.direction}
                    data-direction={handle.direction}
                    className={styles.resizeHandle}
                    style={{
                        left: handle.left,
                        top: handle.top,
                        cursor: `${handle.direction}-resize`
                    }}
                    onPointerDown={handlePointerDown}
                    onMouseDown={onResizeMouseDown}
                    onClick={event => event.stopPropagation()}
                />
            ))}
        </div>
    );
}

export default SelectionFrame;