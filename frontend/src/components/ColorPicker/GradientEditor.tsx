import { useRef } from 'react';
import type { GradientFill } from '../../types/fill';
import {
    getGradientCSS,
    updateGradientStop,
    addGradientStop,
    removeGradientStop
} from '../../functions/gradient';

import { useDomDrag } from '../../hooks/useDomDrag';
import Select from '../Select/Select';
import styles from './ColorPicker.module.css';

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
        event: React.MouseEvent,
        id: string,
        position: number
    ) {
        event.stopPropagation();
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

        const lastStop = gradient.stops[gradient.stops.length - 1];

        if (lastStop) {
            onSelect(lastStop.id);
        }
    }

    return (
        <div className={styles.gradientEditor}>
            <Select
                value={
                    value.gradientType === 'linear'
                        ? 'Linear'
                        : 'Radial'
                }
                options={['Linear', 'Radial']}
                searchable={false}
                isFont={false}
                title="Gradient"
                onChange={type => onChange({
                    ...value,
                    gradientType: type === 'Linear'
                        ? 'linear'
                        : 'radial'
                })}
            />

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
                                        };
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