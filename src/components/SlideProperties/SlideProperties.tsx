import { useEffect, useRef, useState } from 'react';
import styles from './SlideProperties.module.css';
import type { Slide } from '../../types/slide';
import Button from '../Button/Button';
import ColorPicker from '../ColorPicker/ColorPicker';
import TextProperties from './TextProperties';
import BackgroundProperties from './BackgroundProperties';
import { useSlideProperties } from '../../hooks/useSlideProperties';

type SlidePropertiesProps = {
    slide: Slide;
    selectedObjectIds: string[];
    backgroundColorChange: (color: string) => void;
    backgroundImageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    setGradientColor?: (index: 0 | 1, color: string) => void;
    gradientColors?: string[];
    gradientAngle?: number;
    setGradientAngle?: (angle: number) => void;
    onSave: () => void;
    onPreview: () => void;
    onClearBackground: () => void;
    backgroundGradientChange: () => void;
};

function SlideProperties({
    slide,
    backgroundColorChange,
    backgroundImageChange,
    setGradientColor,
    gradientAngle,
    gradientColors = ['#000000', '#FFFFFF'],
    setGradientAngle,
    selectedObjectIds,
    onSave,
    onPreview,
    onClearBackground,
    backgroundGradientChange
}: SlidePropertiesProps) {

    const imageInputRef = useRef<HTMLInputElement>(null);
    const [gradientAngleInput, setGradientAngleInput] = useState(
        String(gradientAngle ?? 40)
    );

    useEffect(() => {
        setGradientAngleInput(String(gradientAngle ?? 40));
    }, [slide.id, gradientAngle]);

    const {
        textObject,
        applyTextStyleChange,
        openColorPicker,
        handleColorChange,
        currentColor,
        colorPickerTitle,
        isColorPickerOpen,
        setIsColorPickerOpen
    } = useSlideProperties({
        slide,
        selectedObjectIds,
        backgroundColorChange,
        setGradientColor,
        gradientColors
    });

    const openImageWindow = () => {
        imageInputRef.current?.click();
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <span className={styles.slideName}>{slide.name}</span>
                <Button
                    item={styles.saveIcon}
                    onClick={onSave}
                />
                <Button
                    item={styles.previewIcon}
                    onClick={onPreview}
                />
            </div>

            {textObject ? (
                <TextProperties
                    textObject={textObject}
                    onStyleChange={applyTextStyleChange}
                    onOpenTextColor={() => openColorPicker('text')}
                />
            ) : (
                <BackgroundProperties
                    slide={slide}
                    gradientColors={gradientColors}
                    gradientAngle={gradientAngle ?? 40}
                    gradientAngleInput={gradientAngleInput}
                    onGradientAngleInputChange={setGradientAngleInput}
                    onOpenBackgroundColor={() =>
                        openColorPicker('background')
                    }
                    onOpenGradientColor={index =>
                        openColorPicker(index)
                    }
                    onOpenImage={openImageWindow}
                    onClearBackground={onClearBackground}
                    onGradientChange={backgroundGradientChange}
                    onGradientAngleChange={angle =>
                        setGradientAngle?.(angle)
                    }
                />
            )}

            <ColorPicker
                isOpen={isColorPickerOpen}
                value={currentColor}
                title={colorPickerTitle}
                onChange={handleColorChange}
                onClose={() => setIsColorPickerOpen(false)}
            />

            <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={backgroundImageChange}
                hidden
            />
        </div>
    );
}

export default SlideProperties;
