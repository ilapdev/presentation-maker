import { useRef, useState } from 'react';
import type { RefObject } from 'react';

import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import GradientEditor from './GradientEditor/GradientEditor';

import useDismiss from './hooks/useDismiss';
import useHexColor from './hooks/useHexColor';

import type { ColorFill } from '../../types/fill';

import {
    createGradient,
    updateGradientStop
} from '../../functions/gradient';

import {
    HEX_COLOR_PATTERN,
    STANDARD_COLORS
} from '../../domain/colors';

import styles from './ColorPicker.module.css';

type ColorPickerProps = {
    isOpen: boolean;
    value: ColorFill;
    title: string;
    onChange: (value: ColorFill) => void;
    onClose: () => void;
    triggerRef?: RefObject<HTMLElement | null>;
};

function ColorPicker({
    isOpen,
    value,
    title,
    onChange,
    onClose,
    triggerRef
}: ColorPickerProps) {
    const pickerRef = useRef<HTMLDivElement>(null);

    const [selectedStopId, setSelectedStopId] = useState('');

    const activeStop = value.type === 'gradient'
        ? value.stops.find(stop => stop.id === selectedStopId)
            ?? value.stops[0]
        : undefined;

    const currentColor = value.type === 'solid'
        ? value.color
        : activeStop?.color ?? '#000000';

    const { hex, setHex } = useHexColor(currentColor, isOpen);

    useDismiss({
        isActive: isOpen,
        containerRef: pickerRef,
        triggerRef,
        onDismiss: onClose
    });

    function changeFillType(fillType: 'solid' | 'gradient') {
        if (fillType === 'solid') {
            onChange({
                type: 'solid',
                color: currentColor
            });

            return;
        }

        if (value.type === 'gradient') {
            return;
        }

        const gradient = createGradient(currentColor);

        setSelectedStopId(gradient.stops[0]?.id ?? '');

        onChange(gradient);
    }

    function changeColor(color: string) {
        if (value.type === 'solid') {
            onChange({
                type: 'solid',
                color
            });

            return;
        }

        if (!activeStop) {
            return;
        }

        onChange(
            updateGradientStop(value, activeStop.id, {
                color
            })
        );
    }

    function handleHexChange(nextColor: string) {
        setHex(nextColor);

        if (HEX_COLOR_PATTERN.test(nextColor)) {
            changeColor(nextColor);
        }
    }

    if (!isOpen) {
        return null;
    }

    return (
        <div className={styles.container} ref={pickerRef}>
            <div className={styles.window}>
                <div className={styles.header}>
                    <span>{title}</span>

                    <Button
                        className={styles.closeButton}
                        title="Close"
                        onClick={onClose}
                    />
                </div>

                <div className={styles.colorContent}>
                    <div className={styles.switcher}>
                        {(['solid', 'gradient'] as const).map(fillType => (
                            <Button
                                key={fillType}
                                aria-pressed={value.type === fillType}
                                onClick={() => changeFillType(fillType)}
                            >
                                {fillType === 'solid' ? 'Solid' : 'Gradient'}
                            </Button>
                        ))}
                    </div>

                    {value.type === 'gradient' && (
                        <GradientEditor
                            value={value}
                            selectedId={activeStop?.id ?? ''}
                            onSelect={setSelectedStopId}
                            onChange={onChange}
                        />
                    )}

                    <div className={styles.colorValue}>
                        <span
                            className={styles.colorPreview}
                            style={{ backgroundColor: currentColor }}
                        />

                        <TextInput
                            value={hex}
                            onChange={handleHexChange}
                            placeholder="#000000"
                        />
                    </div>

                    <span className={styles.paletteTitle}>
                        Standard colors
                    </span>

                    <div className={styles.colorPalette}>
                        {STANDARD_COLORS.map(color => (
                            <Button
                                key={color}
                                className={`${styles.colorItem} ${
                                    currentColor.toUpperCase() === color
                                        ? styles.selectedColor
                                        : ''
                                }`}
                                style={{ backgroundColor: color }}
                                onClick={() => changeColor(color)}
                                aria-label={color}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ColorPicker;