import { useEffect, useRef, useState } from 'react';
import styles from './ColorPicker.module.css';
import Button from '../Button/Button';

type ColorPickerProps = {
    isOpen: boolean;
    value: string;
    title: string;
    onChange: (value: string) => void;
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
    const [hex, setHex] = useState(value);

    useEffect(() => {
        setHex(value);
    }, [value, isOpen]);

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
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    function handleHexChange(nextValue: string) {
        setHex(nextValue);

        if (/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(nextValue)) {
            onChange(nextValue);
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
                    <div className={styles.colorValue}>
                        <span
                            className={styles.colorPreview}
                            style={{ backgroundColor: value }}
                        />

                        <input
                            className={styles.hexInput}
                            value={hex}
                            onChange={(event) =>
                                handleHexChange(event.target.value)
                            }
                            maxLength={7}
                            placeholder="#000000"
                        />
                    </div>

                    <span className={styles.paletteTitle}>
                        Стандартные цвета
                    </span>

                    <div className={styles.colorPalette}>
                        {COLORS.map((color) => (
                            <button
                                key={color}
                                type="button"
                                className={`${styles.colorItem} ${
                                    value.toUpperCase() === color
                                        ? styles.selectedColor
                                        : ''
                                }`}
                                style={{ backgroundColor: color }}
                                onClick={() => {
                                    setHex(color);
                                    onChange(color);
                                }}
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
