import { useEffect, useRef, useState } from 'react';
import styles from './ColorPicker.module.css';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import Select from '../Select/Select';
import GradientEditor from './GradientEditor';

import type { ColorFill } from '../../types/fill';

import {
    createGradient,
    getGradientCSS,
    updateGradientStop
} from '../../functions/gradient';

type ColorPickerProps = {
    isOpen: boolean;
    value: ColorFill;
    title: string;
    onChange: (value: ColorFill) => void;
    onClose: () => void;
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
    onClose
}: ColorPickerProps) {
    const selectRef = useRef<HTMLDivElement>(null);

    const fill = value;

    const [selectedId, setSelectedId] = useState('');
    const [hex, setHex] = useState('#000000');

    const activeStop = fill.type === 'gradient'
        ? fill.stops.find(stop => stop.id === selectedId)
            ?? fill.stops[0]
        : undefined;

    const currentColor = fill.type === 'solid'
        ? fill.color
        : activeStop?.color ?? '#000000';

    useEffect(() => {
        setSelectedId('');
    }, [isOpen]);

    useEffect(() => {
        setHex(currentColor);
    }, [currentColor, selectedId, isOpen]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                selectRef.current &&
                !selectRef.current.contains(event.target as Node)
            ) {
                onClose();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                onClose();
            }
        }

        if (isOpen) {
            document.addEventListener(
                'mousedown',
                handleClickOutside
            );

            document.addEventListener(
                'keydown',
                handleKeyDown
            );
        }

        return () => {
            document.removeEventListener(
                'mousedown',
                handleClickOutside
            );

            document.removeEventListener(
                'keydown',
                handleKeyDown
            );
        };
    }, [isOpen, onClose]);

    function changeFillType(type: string) {
        if (type === 'Solid') {
            onChange({
                type: 'solid',
                color: currentColor
            });

            return;
        }

        if (fill.type === 'gradient') return;

        const gradient = createGradient(currentColor);

        setSelectedId(gradient.stops[0]?.id ?? '');

        onChange(gradient);
    }

    function changeColor(color: string) {
        if (fill.type === 'solid') {
            onChange({
                type: 'solid',
                color: color
            });

            return;
        }

        if (!activeStop) return;

        onChange(
            updateGradientStop(fill, activeStop.id, {
                color: color
            })
        );
    }

    function handleHexChange(nextValue: string) {
        setHex(nextValue);

        if (/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(nextValue)) {
            changeColor(nextValue);
        }
    }

    if (!isOpen) return null;

    return (
        <div className={styles.container} ref={selectRef}>
            <div className={styles.fontWindow}>

                <div className={styles.fontHeader}>
                    <span>{title}</span>

                    <Button
                        className={styles.closeButton}
                        onClick={onClose}
                    />
                </div>

                <div className={styles.colorContent}>

                    <Select
                        value={
                            fill.type === 'solid'
                                ? 'Solid'
                                : 'Gradient'
                        }
                        options={['Solid', 'Gradient']}
                        title="Fill"
                        searchable={false}
                        isFont={false}
                        onChange={changeFillType}
                    />

                    {fill.type === 'gradient' && (
                        <GradientEditor
                            value={fill}
                            selectedId={activeStop?.id ?? ''}
                            onSelect={setSelectedId}
                            onChange={onChange}
                        />
                    )}

                    <div
                        className={styles.fillPreview}
                        style={{
                            background: fill.type === 'gradient'
                                ? getGradientCSS(fill)
                                : fill.color
                        }}
                    />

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
                        Стандартные цвета
                    </span>

                    <div className={styles.colorPalette}>
                        {COLORS.map(color => (
                            <button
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