import { useRef } from 'react';
import type { MouseEvent, KeyboardEvent } from 'react';

import Button from '../../Button/Button';
import type { GradientFill } from '../../../types/fill';
import {
    getGradientCSS,
    updateGradientStop,
    addGradientStop,
    removeGradientStop
} from '../../../functions/gradient';
import { useDomDrag } from '../../../hooks/useDomDrag';

import styles from '../ColorPicker.module.css';
import GradientTypeSelect from './GradientTypeSelect/GradientTypeSelect';
import Rotate from "../../../assets/images/Rotate.svg"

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

    function handleStopDrag(
        event: MouseEvent<HTMLButtonElement>,
        stopId: string,
        position: number
    ) {
        if (event.button !== 0) return;

        event.stopPropagation();
        event.currentTarget.focus();
        onSelect(stopId);

        const barWidth = barRef.current?.clientWidth ?? 0;

        if (!barWidth) return;

        startDrag(event, {
            onMove: deltaX => {
                const nextPosition = Math.max(
                    0,
                    Math.min(100, position + deltaX / barWidth * 100)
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
        if (event.target !== event.currentTarget) return;

        const bounds = barRef.current?.getBoundingClientRect();

        if (!bounds?.width) return;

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

        const newStop = gradient.stops.find(
            stop => !value.stops.some(
                previousStop => previousStop.id === stop.id
            )
        );

        onChange(gradient);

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

        event.preventDefault();
        event.stopPropagation();

        const gradient = removeGradientStop(value, stopId);

        if (gradient === value) return;

        onChange(gradient);

        if (selectedId === stopId) {
            const firstStop = gradient.stops[0];

            if (firstStop) {
                onSelect(firstStop.id);
            }
        }
    }

    return (
        <div className={styles.gradientEditor}>
            <div className={styles.gradientSettings}>
                <GradientTypeSelect
                    value={value.gradientType}
                    onChange={gradientType => onChange({
                        ...value,
                        gradientType
                    })}
                />

                <Button
                    className={styles.rotateGradient}
                    title="Rotate gradient by 90°"
                    aria-label="Rotate gradient by 90 degrees"
                    disabled={value.gradientType !== 'linear'}
                    onClick={() => onChange({
                        ...value,
                        angle: ((value.angle + 90) % 360 + 360) % 360
                    })}
                >
                    <img
                        src={Rotate}
                        alt=""
                        width={18}
                        height={18}
                    />
                </Button>
            </div>

            <div className={styles.gradientTrack}>
                <div
                    ref={barRef}
                    className={styles.gradientBar}
                    style={{ background: getGradientCSS(value, true) }}
                    onDoubleClick={handleAddStop}
                    title="Double-click to add a color stop"
                >
                    {value.stops.map(stop => (
                        <Button
                            key={stop.id}
                            aria-label={`Gradient stop at ${Math.round(
                                stop.position
                            )}%`}
                            aria-pressed={selectedId === stop.id}
                            className={`${styles.gradientStop} ${
                                selectedId === stop.id
                                    ? styles.activeStop
                                    : ''
                            }`}
                            style={{
                                left: `${stop.position}%`,
                                backgroundColor: stop.color
                            }}
                            onMouseDown={event => handleStopDrag(
                                event,
                                stop.id,
                                stop.position
                            )}
                            onClick={() => onSelect(stop.id)}
                            onKeyDown={event => handleStopKeyDown(
                                event,
                                stop.id
                            )}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default GradientEditor;