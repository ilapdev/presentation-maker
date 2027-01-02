import type { CSSProperties } from 'react';
import Button from '../../../Button/Button';
import type { TextObject } from '../../../../types/objects';
import { getGradientCSS } from '../../../../functions/gradient';
import styles from '../TextProperties.module.css';

type TextFillProps = {
    textObject: TextObject;
    isImageOpen: boolean;
    onOpenColor: () => void;
    onOpenGradient: () => void;
    onOpenImage: () => void;
};

function TextFill({
    textObject,
    isImageOpen,
    onOpenColor,
    onOpenGradient,
    onOpenImage
}: TextFillProps) {
    const fontColor = textObject.fill?.type === 'solid'
        ? textObject.fill.color
        : textObject.fontColor;

    let activeFill: 'solid' | 'gradient' | 'image' =
        textObject.fill?.type ?? 'solid';

    if (isImageOpen || textObject.imageFill) {
        activeFill = 'image';
    }

    let fillLabel = fontColor === '#000000' ? 'Black' : fontColor;
    let previewStyle: CSSProperties = {
        backgroundColor: fontColor
    };
    let openPicker = onOpenColor;

    if (textObject.imageFill) {
        fillLabel = 'Image';
        previewStyle = {
            backgroundImage: `url(${JSON.stringify(textObject.imageFill)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
        };
        openPicker = onOpenImage;
    } else if (textObject.fill?.type === 'gradient') {
        fillLabel = 'Gradient';
        previewStyle = {
            background: getGradientCSS(textObject.fill)
        };
        openPicker = onOpenGradient;
    }

    const fillOptions = [
        {
            value: 'solid',
            label: 'Solid fill',
            icon: styles.itemColor,
            onClick: onOpenColor
        },
        {
            value: 'gradient',
            label: 'Gradient fill',
            icon: styles.itemGradient,
            onClick: onOpenGradient
        },
        {
            value: 'image',
            label: 'Image fill',
            icon: styles.itemFoto,
            onClick: onOpenImage
        }
    ];

    return (
        <div className={styles.textSection}>
            <h3 className={styles.propertyTitle}>Fill</h3>

            <div className={styles.buttonGroup}>
                {fillOptions.map(option => (
                    <Button
                        key={option.value}
                        item={`${option.icon} ${
                            activeFill === option.value
                                ? styles.propertyActive
                                : ''
                        }`}
                        title={option.label}
                        aria-label={option.label}
                        aria-pressed={activeFill === option.value}
                        onClick={option.onClick}
                    />
                ))}
            </div>

            <Button
                className={styles.textColorField}
                onClick={openPicker}
            >
                <span
                    className={styles.textColorPreview}
                    style={previewStyle}
                    aria-hidden="true"
                />

                <span>{fillLabel}</span>

                <span
                    className={styles.chevronIcon}
                    aria-hidden="true"
                />
            </Button>
        </div>
    );
}

export default TextFill;