import type { PointerEvent, KeyboardEvent } from 'react';
import type { GradientFill } from '../../../../types/fill';
import { getGradientCSS } from '../../../../functions/gradient';
import styles from './GradientDirection.module.css';

type GradientDirectionProps = {
    value: GradientFill;
    onChange: (value: GradientFill) => void;
};

function normalizeAngle(value: number): number {
    return ((Math.round(value) % 360) + 360) % 360;
}

function GradientDirection({
    value,
    onChange
}: GradientDirectionProps) {
    const angle = normalizeAngle(value.angle);

    function changeFromPointer(event: PointerEvent<HTMLDivElement>) {
        const bounds = event.currentTarget.getBoundingClientRect();

        const x = event.clientX - bounds.left - bounds.width / 2;
        const y = event.clientY - bounds.top - bounds.height / 2;

        if (Math.hypot(x, y) < 5) return;

        const degrees = Math.atan2(x, -y) * 180 / Math.PI;
        const step = event.shiftKey ? 15 : 1;

        onChange({
            ...value,
            angle: normalizeAngle(Math.round(degrees / step) * step)
        });
    }

    function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
        if (event.button !== 0 || !event.isPrimary) return;

        event.preventDefault();
        event.stopPropagation();

        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);

        changeFromPointer(event);
    }

    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        let direction = 0;

        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            direction = 1;
        }

        if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            direction = -1;
        }

        if (!direction) return;

        event.preventDefault();
        event.stopPropagation();

        const step = event.shiftKey ? 15 : 1;

        onChange({
            ...value,
            angle: normalizeAngle(angle + direction * step)
        });
    }

    return (
        <div
            className={styles.preview}
            style={{ background: getGradientCSS(value) }}
            role="slider"
            tabIndex={0}
            aria-label="Gradient direction"
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={angle}
            aria-valuetext={`${angle}°`}
            title="Drag to rotate. Hold Shift for 15° steps"
            onPointerDown={handlePointerDown}
            onPointerMove={event => {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                    changeFromPointer(event);
                }
            }}
            onKeyDown={handleKeyDown}
        >
            <span
                className={styles.direction}
                style={{ transform: `rotate(${angle - 90}deg)` }}
                aria-hidden="true"
            >
                <span className={styles.start} />
                <span className={styles.end} />
            </span>
        </div>
    );
}

export default GradientDirection;