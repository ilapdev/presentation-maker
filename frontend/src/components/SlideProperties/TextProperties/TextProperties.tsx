import type { CSSProperties } from 'react';

import Button from '../../Button/Button';
import TextInput from '../../TextInput/TextInput';
import Select from '../../Select/Select';

import TextNumberField from './TextNumberField/TextNumberField';
import useTextProperties from './hooks/useTextProperties';

import type { TextObject } from '../../../types/objects';
import type { TextStyleChanges } from '../../../functions/objects';

import { FONTS_LIST } from '../../../assets/fonts/FONTS_LIST';
import { getGradientCSS } from '../../../functions/gradient';

import {
    changeLineHeight,
    changeLetterSpacing,
    changeOpacity,
    alignObject
} from './textPropertyHandlers';

import styles from './TextProperties.module.css';

const objectAlignmentGroups = [
    {
        name: 'horizontal',
        options: [
            {
                value: 'left',
                title: 'Align object left',
                iconClassName: styles.alignLeft
            },
            {
                value: 'center',
                title: 'Center object horizontally',
                iconClassName: styles.alignCenter
            },
            {
                value: 'right',
                title: 'Align object right',
                iconClassName: styles.alignRight
            }
        ]
    },
    {
        name: 'vertical',
        options: [
            {
                value: 'top',
                title: 'Align object top',
                iconClassName: styles.alignTop
            },
            {
                value: 'middle',
                title: 'Center object vertically',
                iconClassName: styles.alignMiddle
            },
            {
                value: 'bottom',
                title: 'Align object bottom',
                iconClassName: styles.alignBottom
            }
        ]
    }
] as const;

const textAlignments = [
    {
        value: 'left',
        title: 'Align text left',
        iconClassName: styles.textAlignLeft
    },
    {
        value: 'center',
        title: 'Center text',
        iconClassName: styles.textAlignCenter
    },
    {
        value: 'right',
        title: 'Align text right',
        iconClassName: styles.textAlignRight
    }
] as const;

const listTypes = [
    {
        value: 'none',
        title: 'No list',
        iconClassName: styles.listNone
    },
    {
        value: 'bullet',
        title: 'Bulleted list',
        iconClassName: styles.listBullet
    },
    {
        value: 'number',
        title: 'Numbered list',
        iconClassName: styles.listNumber
    }
] as const;

type TextPropertiesProps = {
    textObject: TextObject;
    onStyleChange: (changes: TextStyleChanges) => void;
    onOpenTextColor: () => void;
    onOpenTextGradient: () => void;
    onOpenTextFill: () => void;
    slideWidth: number;
    slideHeight: number;
    isImageOpen: boolean;
};

function TextProperties({
    textObject,
    onStyleChange,
    onOpenTextColor,
    onOpenTextGradient,
    onOpenTextFill,
    slideWidth,
    slideHeight,
    isImageOpen
}: TextPropertiesProps) {
    const {
        fontSizeInput,
        weightName,
        presetName,
        weightNames,
        presetNames,
        handleFontSizeChange,
        resetFontSizeInput,
        handleFontWeightChange,
        handleTextPresetChange
    } = useTextProperties(textObject, onStyleChange);

    const fontWeight = textObject.fontWeight ?? 400;
    const fontStyle = textObject.fontStyle ?? 'normal';
    const textAlign = textObject.textAlign ?? 'left';
    const listType = textObject.listType ?? 'none';
    const lineHeight = textObject.lineHeight ?? 120;
    const letterSpacing = textObject.letterSpacing ?? 0;
    const opacity = textObject.opacity ?? 1;

    const isBold = fontWeight >= 700;
    const isItalic = fontStyle === 'italic';

    const fontColor = textObject.fill?.type === 'solid'
        ? textObject.fill.color
        : textObject.fontColor;

    let activeFill: 'solid' | 'gradient' | 'image' =
        textObject.fill?.type ?? 'solid';

    if (isImageOpen || textObject.imageFill) {
        activeFill = 'image';
    }

    let fillLabel = fontColor === '#000000'
        ? 'Black'
        : fontColor;

    let fillPreviewStyle: CSSProperties = {
        backgroundColor: fontColor
    };

    let openFillPicker = onOpenTextColor;

    if (textObject.imageFill) {
        fillLabel = 'Image';

        fillPreviewStyle = {
            backgroundImage: `url(${JSON.stringify(textObject.imageFill)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
        };

        openFillPicker = onOpenTextFill;
    } else if (textObject.fill?.type === 'gradient') {
        fillLabel = 'Gradient';

        fillPreviewStyle = {
            background: getGradientCSS(textObject.fill)
        };

        openFillPicker = onOpenTextGradient;
    }

    return (
        <div className={styles.textProperties}>
            <div className={styles.alignmentPanel}>
                {objectAlignmentGroups.map(group => (
                    <div
                        key={group.name}
                        className={styles.buttonGroup}
                    >
                        {group.options.map(alignment => (
                            <Button
                                key={alignment.value}
                                item={alignment.iconClassName}
                                title={alignment.title}
                                aria-label={alignment.title}
                                onClick={() => alignObject(
                                    textObject,
                                    alignment.value,
                                    slideWidth,
                                    slideHeight,
                                    onStyleChange
                                )}
                            />
                        ))}
                    </div>
                ))}
            </div>

            <div className={styles.textSection}>
                <h3 className={styles.propertyTitle}>Text</h3>

                <Select
                    value={presetName}
                    options={presetNames}
                    title="Text style"
                    searchable={false}
                    isFont={false}
                    onChange={handleTextPresetChange}
                />

                <Select
                    value={textObject.fontFamily}
                    options={FONTS_LIST}
                    onChange={fontFamily => {
                        onStyleChange({ fontFamily });
                    }}
                />

                <div className={styles.propertyGrid}>
                    <div className={styles.propertyField}>
                        <label>Weight</label>

                        <Select
                            value={weightName}
                            options={weightNames}
                            title="Weight"
                            searchable={false}
                            isFont={false}
                            onChange={handleFontWeightChange}
                        />
                    </div>

                    <div className={styles.propertyField}>
                        <label>Size</label>

                        <TextInput
                            className="inputNumber"
                            type="number"
                            aria-label="Font size"
                            min={2}
                            max={200}
                            value={fontSizeInput}
                            onChange={handleFontSizeChange}
                            onFocus={event => {
                                event.currentTarget.select();
                            }}
                            onBlur={resetFontSizeInput}
                            onKeyDown={event => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    event.currentTarget.blur();
                                }
                            }}
                        />
                    </div>
                </div>

                <div className={styles.propertyGrid}>
                    <TextNumberField
                        objectId={textObject.id}
                        value={`${lineHeight}%`}
                        label="Line height"
                        iconClassName={styles.lineHeightIcon}
                        onCommit={value => {
                            changeLineHeight(value, onStyleChange);
                        }}
                    />

                    <TextNumberField
                        objectId={textObject.id}
                        value={`${letterSpacing}%`}
                        label="Letter spacing"
                        iconClassName={styles.letterSpacingIcon}
                        onCommit={value => {
                            changeLetterSpacing(value, onStyleChange);
                        }}
                    />
                </div>

                <div className={styles.formattingRow}>
                    <Button
                        item={`${styles.boldIcon} ${
                            isBold ? styles.propertyActive : ''
                        }`}
                        title="Bold"
                        aria-label="Bold"
                        aria-pressed={isBold}
                        onClick={() => onStyleChange({
                            fontWeight: isBold ? 400 : 700
                        })}
                    />

                    <Button
                        item={`${styles.italicIcon} ${
                            isItalic ? styles.propertyActive : ''
                        }`}
                        title="Italic"
                        aria-label="Italic"
                        aria-pressed={isItalic}
                        onClick={() => onStyleChange({
                            fontStyle: isItalic ? 'normal' : 'italic'
                        })}
                    />

                    <Button
                        item={`${styles.underlineIcon} ${
                            textObject.underline
                                ? styles.propertyActive
                                : ''
                        }`}
                        title="Underline"
                        aria-label="Underline"
                        aria-pressed={Boolean(textObject.underline)}
                        onClick={() => onStyleChange({
                            underline: !textObject.underline
                        })}
                    />

                    <Button
                        item={`${styles.strikeIcon} ${
                            textObject.strikethrough
                                ? styles.propertyActive
                                : ''
                        }`}
                        title="Strikethrough"
                        aria-label="Strikethrough"
                        aria-pressed={Boolean(textObject.strikethrough)}
                        onClick={() => onStyleChange({
                            strikethrough: !textObject.strikethrough
                        })}
                    />
                </div>

                <div className={styles.propertyGrid}>
                    <div className={styles.buttonGroup}>
                        {textAlignments.map(alignment => (
                            <Button
                                key={alignment.value}
                                item={`${alignment.iconClassName} ${
                                    textAlign === alignment.value
                                        ? styles.propertyActive
                                        : ''
                                }`}
                                title={alignment.title}
                                aria-label={alignment.title}
                                aria-pressed={textAlign === alignment.value}
                                onClick={() => onStyleChange({
                                    textAlign: alignment.value
                                })}
                            />
                        ))}
                    </div>

                    <div className={styles.buttonGroup}>
                        {listTypes.map(list => (
                            <Button
                                key={list.value}
                                item={`${list.iconClassName} ${
                                    listType === list.value
                                        ? styles.propertyActive
                                        : ''
                                }`}
                                title={list.title}
                                aria-label={list.title}
                                aria-pressed={listType === list.value}
                                onClick={() => onStyleChange({
                                    listType: list.value
                                })}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className={styles.textSection}>
                <h3 className={styles.propertyTitle}>Fill</h3>

                <div className={styles.buttonGroup}>
                    <Button
                        item={`${styles.itemColor} ${
                            activeFill === 'solid'
                                ? styles.propertyActive
                                : ''
                        }`}
                        title="Solid"
                        aria-label="Solid fill"
                        aria-pressed={activeFill === 'solid'}
                        onClick={onOpenTextColor}
                    />

                    <Button
                        item={`${styles.itemGradient} ${
                            activeFill === 'gradient'
                                ? styles.propertyActive
                                : ''
                        }`}
                        title="Gradient"
                        aria-label="Gradient fill"
                        aria-pressed={activeFill === 'gradient'}
                        onClick={onOpenTextGradient}
                    />

                    <Button
                        item={`${styles.itemFoto} ${
                            activeFill === 'image'
                                ? styles.propertyActive
                                : ''
                        }`}
                        title="Image"
                        aria-label="Image fill"
                        aria-pressed={activeFill === 'image'}
                        onClick={onOpenTextFill}
                    />
                </div>

                <Button
                    className={styles.textColorField}
                    onClick={openFillPicker}
                >
                    <span
                        className={styles.textColorPreview}
                        style={fillPreviewStyle}
                        aria-hidden="true"
                    />

                    <span>{fillLabel}</span>

                    <span
                        className={styles.chevronIcon}
                        aria-hidden="true"
                    />
                </Button>
            </div>

            <div className={styles.textSection}>
                <div className={styles.propertyHeader}>
                    <h3 className={styles.propertyTitle}>
                        Opacity
                    </h3>

                    <TextNumberField
                        objectId={textObject.id}
                        value={`${Math.round(opacity * 100)}%`}
                        label="Opacity"
                        iconClassName={styles.opacityIcon}
                        className={styles.opacityInput}
                        onCommit={value => {
                            changeOpacity(value, onStyleChange);
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

export default TextProperties;