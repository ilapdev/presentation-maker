import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import GradientEditor from './GradientEditor/GradientEditor';
import ColorArea from './ColorArea/ColorArea';

import useDismiss from './hooks/useDismiss';
import useHexColor from './hooks/useHexColor';

import { useAppDispatch } from '../../store/hooks';
import {
    beginHistoryGroup,
    endHistoryGroup
} from '../../store/historyGrouping';

import type { ColorFill } from '../../types/fill';
import {
    createGradient,
    updateGradientStop
} from '../../functions/gradient';
import {
    HEX_COLOR_PATTERN,
    STANDARD_COLORS
} from '../../domain/colors';

import closeIcon from '../../assets/images/Close.svg';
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
    onChange,
    onClose,
    triggerRef
}: ColorPickerProps) {
    const dispatch = useAppDispatch();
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

    useEffect(() => {
        if (!isOpen) return;

        dispatch(beginHistoryGroup());

        return () => {
            dispatch(endHistoryGroup());
        };
    }, [dispatch, isOpen]);

    useDismiss({
        isActive: isOpen,
        containerRef: pickerRef,
        triggerRef,
        onDismiss: onClose
    });

    function changeFillType(fillType: 'solid' | 'gradient') {
        if (value.type === fillType) return;

        if (fillType === 'solid') {
            onChange({
                type: 'solid',
                color: currentColor
            });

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

        if (!activeStop) return;

        onChange(
            updateGradientStop(value, activeStop.id, { color })
        );
    }

    function handleHexChange(nextColor: string) {
        setHex(nextColor);

        if (HEX_COLOR_PATTERN.test(nextColor)) {
            changeColor(nextColor);
        }
    }

    if (!isOpen) return null;

    const pickerTitle = value.type === 'gradient'
        ? 'Gradient'
        : 'Fill';

    return (
        <div ref={pickerRef} className={styles.container}>
            <div
                className={styles.window}
                role="dialog"
                aria-label={pickerTitle}
            >
                <div className={styles.header}>
                    <span>{pickerTitle}</span>

                    <Button
                        className={styles.closeButton}
                        title="Close"
                        aria-label="Close color picker"
                        onClick={onClose}
                    >
                        <img src={closeIcon} alt="" />
                    </Button>
                </div>

                <div className={styles.colorContent}>
                    <div className={styles.switcher}>
                        <Button
                            aria-pressed={value.type === 'solid'}
                            onClick={() => changeFillType('solid')}
                            text="Solid"
                        />

                        <Button
                            aria-pressed={value.type === 'gradient'}
                            onClick={() => changeFillType('gradient')}
                            text="Gradient"
                        />
                    </div>

                    {value.type === 'gradient' && (
                        <GradientEditor
                            value={value}
                            selectedId={activeStop?.id ?? ''}
                            onSelect={setSelectedStopId}
                            onChange={onChange}
                        />
                    )}

                    <ColorArea
                        value={currentColor}
                        onChange={changeColor}
                    />

                    <div className={styles.colorValue}>
                        <span
                            className={styles.colorPreview}
                            style={{ backgroundColor: currentColor }}
                            aria-hidden="true"
                        />

                        <TextInput
                            unstyled
                            value={hex}
                            onChange={handleHexChange}
                            onBlur={() => setHex(currentColor)}
                            onKeyDown={event => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    event.currentTarget.blur();
                                }
                            }}
                            aria-label="Hex color"
                            placeholder="#000000"
                            spellCheck={false}
                            autoComplete="off"
                        />
                    </div>

                    <span className={styles.paletteTitle}>
                        Standard colors
                    </span>

                    <div className={styles.colorPalette}>
                        {STANDARD_COLORS.map(color => {
                            const isSelected =
                                currentColor.toUpperCase() ===
                                color.toUpperCase();

                            return (
                                <Button
                                    key={color}
                                    className={`${styles.colorItem} ${
                                        isSelected
                                            ? styles.selectedColor
                                            : ''
                                    }`}
                                    style={{ backgroundColor: color }}
                                    onClick={() => changeColor(color)}
                                    aria-label={color}
                                    aria-pressed={isSelected}
                                />
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ColorPicker;