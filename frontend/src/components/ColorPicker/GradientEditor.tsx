import { useRef } from 'react';
import type { GradientFill } from '../../types/fill';
import {
    getGradientCSS,
    updateGradientStop,
    addGradientStop,
    removeGradientStop
} from '../../functions/gradient';

import { useDomDrag } from '../../hooks/useDomDrag';
import styles from './ColorPicker.module.css';
import Button from '../Button/Button';

type GradientEditorProps = {
    value: GradientFill;
    selectedId: string;
    onSelect: (id: string) => void;
    onChange: (value: GradientFill) => void;
};

function GradientEditor({
    value,
    selectedId,
    onSelect,
    onChange
}: GradientEditorProps) {
    const barRef = useRef<HTMLDivElement>(null);
    const { startDrag } = useDomDrag();

    const angle = ((Math.round(value.angle) % 360) + 360) % 360;

    function changeAngle(event: React.PointerEvent<HTMLDivElement>) {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;

        if (Math.hypot(x, y) < 3) return;

        const degrees = Math.atan2(x, -y) * 180 / Math.PI;
        const step = event.shiftKey ? 15 : 1;
        const nextAngle = (Math.round(degrees / step) * step + 360) % 360;

        if (nextAngle !== angle) {
            onChange({ ...value, angle: nextAngle });
        }
    }

    function handleStopDrag(
        event: React.MouseEvent<HTMLButtonElement>,
        id: string,
        position: number
    ) {
        event.stopPropagation();
        if (event.button !== 0) return;
        event.currentTarget.focus();
        onSelect(id);

        const width = barRef.current?.clientWidth ?? 0;

        if (!width) return;

        startDrag(event, {
            onMove: deltaX => {
                const nextPosition = Math.max(
                    0,
                    Math.min(
                        100,
                        position + deltaX / width * 100
                    )
                );

                onChange(
                    updateGradientStop(value, id, {
                        position: nextPosition
                    })
                );
            },
            onEnd: () => {}
        });
    }

    function handleAddStop(event: React.MouseEvent) {
        if (event.target !== event.currentTarget) return;

        const rect = barRef.current?.getBoundingClientRect();

        if (!rect || !rect.width) return;

        const position = Math.max(
            0,
            Math.min(
                100,
                (event.clientX - rect.left) / rect.width * 100
            )
        );

        const color = value.stops.find(
            stop => stop.id === selectedId
        )?.color ?? '#000000';

        const gradient = addGradientStop(
            value,
            position,
            color
        );

        onChange(gradient);

        const lastStop = gradient.stops.find(
            stop => !value.stops.some(previous => previous.id === stop.id)
        );

        if (lastStop) {
            onSelect(lastStop.id);
        }
    }

    return (
        <div className={styles.gradientEditor}>
            <div className={styles.switcher}>
                {(['linear', 'radial'] as const).map(gradientType => (
                    <Button
                        key={gradientType}
                        type="button"
                        aria-pressed={value.gradientType === gradientType}
                        onClick={() => onChange({ ...value, gradientType })}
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
                    onPointerDown={event => {
                        if (event.button !== 0 || !event.isPrimary) return;

                        event.currentTarget.setPointerCapture(event.pointerId);
                        changeAngle(event);
                    }}
                    onPointerMove={event => {
                        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                            changeAngle(event);
                        }
                    }}
                    onKeyDown={event => {
                        const increase = event.key === 'ArrowRight' || event.key === 'ArrowUp';
                        const decrease = event.key === 'ArrowLeft' || event.key === 'ArrowDown';

                        if (!increase && !decrease) return;

                        event.preventDefault();
                        event.stopPropagation();
                        const step = event.shiftKey ? 15 : 1;
                        onChange({
                            ...value,
                            angle: (angle + (increase ? step : -step) + 360) % 360
                        });
                    }}
                >
                    <span
                        className={styles.needle}
                        style={{ transform: `rotate(${angle}deg)` }}
                    />
                    <span className={styles.degrees}>{angle}°</span>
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
                    style={{
                        background: getGradientCSS(value, true)
                    }}
                    onDoubleClick={handleAddStop}
                >
                    {value.stops.map(stop => (
                        <button
                            key={stop.id}
                            type="button"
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
                                handleStopDrag(
                                    event,
                                    stop.id,
                                    stop.position
                                )
                            }
                            onClick={() => onSelect(stop.id)}
                            onKeyDown={event => {
                                if (
                                    event.key === 'Delete' ||
                                    event.key === 'Backspace'
                                ) {
                                    event.stopPropagation();
                                    event.preventDefault();

                                    const gradient =
                                        removeGradientStop(
                                            value,
                                            stop.id
                                        );

                                    onChange(gradient);

                                    if (gradient !== value) {
                                        const firstStop = gradient.stops[0];

                                        if (firstStop) {
                                            onSelect(firstStop.id);
                                        }
                                    }
                                }
                            }}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default GradientEditor;
