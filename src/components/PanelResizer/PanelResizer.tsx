import styles from './PanelResizer.module.css';
import type { PointerEvent } from 'react';

type PanelResizerProps = {
    side: 'left' | 'right';
    isResizing: boolean;
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerUp: () => void;
};

function PanelResizer({
    side,
    isResizing,
    onPointerDown,
    onPointerMove,
    onPointerUp
}: PanelResizerProps) {
    return (
        <div
            className={`
                ${styles.resizer}
                ${styles[side]}
                ${isResizing ? styles.active : ''}
            `}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onLostPointerCapture={onPointerUp}
        />
    );
}

export default PanelResizer;