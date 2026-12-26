import { useRef, useState } from 'react';
import type { RefObject } from 'react';
import styles from './ColorPicker.module.css';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import GradientEditor from './GradientEditor';
import useDismiss from './hooks/useDismiss';
import useHexColor from './hooks/useHexColor';

import type { ColorFill } from '../../types/fill';

import {
    createGradient,
    updateGradientStop
} from '../../functions/gradient';

type ColorPickerProps = {
    isOpen: boolean;
    value: ColorFill;
    title: string;
    onChange: (value: ColorFill) => void;
    onClose: () => void;
    triggerRef?: RefObject<HTMLElement | null>;
};

const COLORS = [
    '#000000',
    '#434343',
    '#808080',
    '#B7B7B7',
    '#FFFFFF',
    '#F44336',
    '#FF9800',
    '#FFC107',
    '#4CAF50',
    '#00BCD4',
    '#2196F3',
    '#3F51B5',
    '#673AB7',
    '#E91E63',
    '#795548'
];

function ColorPicker({
    isOpen,
    value,
    title,
    onChange,
    onClose,
    triggerRef
}: ColorPickerProps) {
    const pickerRef = useRef<HTMLDivElement>(null);

    const [selectedId, setSelectedId] = useState('');

    const activeStop = value.type === 'gradient'
        ? value.stops.find(stop => stop.id === selectedId)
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

    function changeFillType(type: 'Solid' | 'Gradient') {
        if (type === 'Solid') {
            onChange({
                type: 'solid',
                color: currentColor
            });

            return;
        }

        if (value.type === 'gradient') return;

        const gradient = createGradient(currentColor);

        setSelectedId(gradient.stops[0]?.id ?? '');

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

        if (!activeStop) return;

        onChange(
            updateGradientStop(value, activeStop.id, {
                color
            })
        );
    }

    function handleHexChange(nextValue: string) {
        setHex(nextValue);

        if (/^#[0-9A-Fa-f]{6}$/.test(nextValue)) {
            changeColor(nextValue);

            return;
        }

        if (/^#[0-9A-Fa-f]{3}$/.test(nextValue)) {
            changeColor(nextValue);
        }
    }

    if (!isOpen) return null;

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
                        {(['Solid', 'Gradient'] as const).map(type => {
                            const isActive =
                                value.type === type.toLowerCase();

                            return (
                                <Button
                                    key={type}
                                    type="button"
                                    className={
                                        isActive
                                            ? styles.switcherButtonActive
                                            : styles.switcherButton
                                    }
                                    onClick={() => changeFillType(type)}
                                >
                                    {type}
                                </Button>
                            );
                        })}
                    </div>

                    {value.type === 'gradient' && (
                        <GradientEditor
                            value={value}
                            selectedId={activeStop?.id ?? ''}
                            onSelect={setSelectedId}
                            onChange={onChange}
                        />
                    )}

                    <div className={styles.colorValue}>
                        <span
                            className={styles.colorPreview}
                            style={{
                                backgroundColor: currentColor
                            }}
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
                        {COLORS.map(color => (
                            <Button
                                key={color}
                                type="button"
                                className={`${styles.colorItem} ${
                                    currentColor.toUpperCase() === color
                                        ? styles.selectedColor
                                        : ''
                                }`}
                                style={{
                                    backgroundColor: color
                                }}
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
