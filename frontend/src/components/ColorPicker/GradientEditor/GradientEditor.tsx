import { useRef } from 'react';
import type {
    MouseEvent,
    PointerEvent,
    KeyboardEvent
} from 'react';

import Button from '../../Button/Button';

import type { GradientFill } from '../../../types/fill';

import {
    getGradientCSS,
    updateGradientStop,
    addGradientStop,
    removeGradientStop
} from '../../../functions/gradient';

import { useDomDrag } from '../../../hooks/useDomDrag';

import styles from '../../ColorPicker/ColorPicker.module.css';

type GradientEditorProps = {
    value: GradientFill;
    selectedId: string;
    onSelect: (id: string) => void;
    onChange: (value: GradientFill) => void;
};

const DEFAULT_ANGLE_STEP = 1;
const LARGE_ANGLE_STEP = 15;

function GradientEditor({
    value,
    selectedId,
    onSelect,
    onChange
}: GradientEditorProps) {
    const barRef = useRef<HTMLDivElement>(null);
    const { startDrag } = useDomDrag();

    const angle = ((Math.round(value.angle) % 360) + 360) % 360;

    function changeAngle(event: PointerEvent<HTMLDivElement>) {
        const bounds = event.currentTarget.getBoundingClientRect();

        const x = event.clientX - bounds.left - bounds.width / 2;
        const y = event.clientY - bounds.top - bounds.height / 2;

        if (Math.hypot(x, y) < 3) {
            return;
        }

        const degrees = Math.atan2(x, -y) * 180 / Math.PI;

        const angleStep = event.shiftKey
            ? LARGE_ANGLE_STEP
            : DEFAULT_ANGLE_STEP;

        const nextAngle =
            (Math.round(degrees / angleStep) * angleStep + 360) % 360;

        if (nextAngle !== angle) {
            onChange({
                ...value,
                angle: nextAngle
            });
        }
    }

    function handleAnglePointerDown(event: PointerEvent<HTMLDivElement>) {
        if (event.button !== 0 || !event.isPrimary) {
            return;
        }

        event.currentTarget.setPointerCapture(event.pointerId);

        changeAngle(event);
    }

    function handleAnglePointerMove(event: PointerEvent<HTMLDivElement>) {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            changeAngle(event);
        }
    }

    function handleAngleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const isIncreaseKey =
            event.key === 'ArrowRight' || event.key === 'ArrowUp';

        const isDecreaseKey =
            event.key === 'ArrowLeft' || event.key === 'ArrowDown';

        if (!isIncreaseKey && !isDecreaseKey) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const angleStep = event.shiftKey
            ? LARGE_ANGLE_STEP
            : DEFAULT_ANGLE_STEP;

        const nextAngle = (
            angle + (isIncreaseKey ? angleStep : -angleStep) + 360
        ) % 360;

        onChange({
            ...value,
            angle: nextAngle
        });
    }

    function handleStopDrag(
        event: MouseEvent<HTMLButtonElement>,
        stopId: string,
        position: number
    ) {
        event.stopPropagation();

        if (event.button !== 0) {
            return;
        }

        event.currentTarget.focus();

        onSelect(stopId);

        const barWidth = barRef.current?.clientWidth ?? 0;

        if (!barWidth) {
            return;
        }

        startDrag(event, {
            onMove: deltaX => {
                const nextPosition = Math.max(
                    0,
                    Math.min(100, position + (deltaX / barWidth) * 100)
                );

                onChange(
                    updateGradientStop(value, stopId, {
                        position: nextPosition
                    })
                );
            },
            onEnd: () => {}
        });
    }

    function handleAddStop(event: MouseEvent<HTMLDivElement>) {
        if (event.target !== event.currentTarget) {
            return;
        }

        const bounds = barRef.current?.getBoundingClientRect();

        if (!bounds || !bounds.width) {
            return;
        }

        const position = Math.max(
            0,
            Math.min(
                100,
                (event.clientX - bounds.left) / bounds.width * 100
            )
        );

        const selectedColor = value.stops.find(
            stop => stop.id === selectedId
        )?.color ?? '#000000';

        const gradient = addGradientStop(
            value,
            position,
            selectedColor
        );

        onChange(gradient);

        const newStop = gradient.stops.find(
            stop => !value.stops.some(
                previousStop => previousStop.id === stop.id
            )
        );

        if (newStop) {
            onSelect(newStop.id);
        }
    }

    function handleStopKeyDown(
        event: KeyboardEvent<HTMLButtonElement>,
        stopId: string
    ) {
        if (event.key !== 'Delete' && event.key !== 'Backspace') {
            return;
        }

        event.stopPropagation();
        event.preventDefault();

        const gradient = removeGradientStop(value, stopId);

        onChange(gradient);

        if (gradient !== value) {
            const firstStop = gradient.stops[0];

            if (firstStop) {
                onSelect(firstStop.id);
            }
        }
    }

    return (
        <div className={styles.gradientEditor}>
            <div className={styles.switcher}>
                {(['linear', 'radial'] as const).map(gradientType => (
                    <Button
                        key={gradientType}
                        aria-pressed={value.gradientType === gradientType}
                        onClick={() => onChange({
                            ...value,
                            gradientType
                        })}
                    >
                        {gradientType === 'linear' ? 'Linear' : 'Radial'}
                    </Button>
                ))}
            </div>

            {value.gradientType === 'linear' ? (
                <div
                    className={styles.angle}
                    style={{ background: getGradientCSS(value) }}
                    role="slider"
                    tabIndex={0}
                    aria-label="Gradient angle"
                    aria-valuemin={0}
                    aria-valuemax={359}
                    aria-valuenow={angle}
                    onPointerDown={handleAnglePointerDown}
                    onPointerMove={handleAnglePointerMove}
                    onKeyDown={handleAngleKeyDown}
                >
                    <span
                        className={styles.needle}
                        style={{ transform: `rotate(${angle}deg)` }}
                    />

                    <span className={styles.degrees}>
                        {angle}°
                    </span>
                </div>
            ) : (
                <div
                    className={styles.preview}
                    style={{ background: getGradientCSS(value) }}
                />
            )}

            <div className={styles.gradientTrack}>
                <div
                    ref={barRef}
                    className={styles.gradientBar}
                    style={{ background: getGradientCSS(value, true) }}
                    onDoubleClick={handleAddStop}
                >
                    {value.stops.map(stop => (
                        <Button
                            key={stop.id}
                            aria-label="Gradient stop"
                            className={`${styles.gradientStop} ${
                                selectedId === stop.id
                                    ? styles.activeStop
                                    : ''
                            }`}
                            style={{
                                left: `${stop.position}%`,
                                backgroundColor: stop.color
                            }}
                            onMouseDown={event =>
                                handleStopDrag(event, stop.id, stop.position)
                            }
                            onClick={() => onSelect(stop.id)}
                            onKeyDown={event =>
                                handleStopKeyDown(event, stop.id)
                            }
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default GradientEditor;