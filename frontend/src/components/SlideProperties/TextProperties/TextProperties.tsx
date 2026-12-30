import { useEffect, useState } from 'react';
import Button from '../../Button/Button';
import TextInput from '../../TextInput/TextInput';
import Select from '../../Select/Select';
import type { TextObject } from '../../../types/objects';
import type { TextStyleChanges } from '../../../functions/objects';
import { FONTS_LIST } from '../../../assets/fonts/FONTS_LIST';

import {
    changeFontSize,
    changeLineHeight,
    changeLetterSpacing,
    changeOpacity,
    changeTextPreset,
    alignObject
} from './textPropertyHandlers';

import styles from './TextProperties.module.css';

const FONT_WEIGHTS = {
    Light: 300,
    Regular: 400,
    Medium: 500,
    'Semi Bold': 600,
    Bold: 700,
    'Extra Bold': 800
} as const;

type TextPropertiesProps = {
    textObject: TextObject;
    onStyleChange: (changes: TextStyleChanges) => void;
    onOpenTextColor: () => void;
    slideWidth: number;
    slideHeight: number;
    onOpenTextGradient: () => void;
    onOpenTextFill: () => void;
    isImageOpen: boolean;
};

function TextProperties({
    textObject,
    onStyleChange,
    onOpenTextColor,
    slideWidth,
    slideHeight,
    onOpenTextGradient,
    onOpenTextFill, 
    isImageOpen
}: TextPropertiesProps) {
    const fontSize = textObject.fontSize ?? 16;
    const fontColor = textObject.fontColor ?? '#000000';
    const fontWeight = textObject.fontWeight ?? 400;
    const fontStyle = textObject.fontStyle ?? 'normal';
    const textAlign = textObject.textAlign ?? 'left';
    const lineHeight = textObject.lineHeight ?? 120;
    const letterSpacing = textObject.letterSpacing ?? 0;
    const opacity = textObject.opacity ?? 1;
    const listType = textObject.listType ?? 'none';

    const weightName = Object.keys(FONT_WEIGHTS).find(
        name => FONT_WEIGHTS[name as keyof typeof FONT_WEIGHTS] === fontWeight
    ) ?? 'Regular';

    const presetName =
        fontSize === 48 && fontWeight === 700 ? 'Title' :
        fontSize === 32 && fontWeight === 500 ? 'Subtitle' :
        fontSize === 24 && fontWeight === 400 ? 'Body' :
        fontSize === 14 && fontWeight === 400 ? 'Caption' :
        'Custom';

    const [fontSizeInput, setFontSizeInput] = useState(
        String(fontSize)
    );

    const activeFill = isImageOpen || textObject.imageFill
        ? 'image'
        : textObject.fill?.type ?? 'solid';

    useEffect(() => {
        setFontSizeInput(String(fontSize));
    }, [textObject.id, fontSize]);

    return (
        <div className={styles.textProperties}>
            <div className={styles.alignmentPanel}>
                <div className={styles.buttonGroup}>
                    <Button
                        item={styles.alignLeft}
                        onClick={() => alignObject(
                            textObject, 'left',
                            slideWidth, slideHeight, onStyleChange
                        )}
                    />

                    <Button
                        item={styles.alignCenter}
                        onClick={() => alignObject(
                            textObject, 'center',
                            slideWidth, slideHeight, onStyleChange
                        )}
                    />

                    <Button
                        item={styles.alignRight}
                        onClick={() => alignObject(
                            textObject, 'right',
                            slideWidth, slideHeight, onStyleChange
                        )}
                    />
                </div>

                <div className={styles.buttonGroup}>
                    <Button
                        item={styles.alignTop}
                        onClick={() => alignObject(
                            textObject, 'top',
                            slideWidth, slideHeight, onStyleChange
                        )}
                    />

                    <Button
                        item={styles.alignMiddle}
                        onClick={() => alignObject(
                            textObject, 'middle',
                            slideWidth, slideHeight, onStyleChange
                        )}
                    />

                    <Button
                        item={styles.alignBottom}
                        onClick={() => alignObject(
                            textObject, 'bottom',
                            slideWidth, slideHeight, onStyleChange
                        )}
                    />
                </div>
            </div>

            <div className={styles.textSection}>
                <h3 className={styles.propertyTitle}>Text</h3>

                <Select
                    value={presetName}
                    options={['Title', 'Subtitle', 'Body', 'Caption']}
                    title="Text style"
                    searchable={false}
                    isFont={false}
                    onChange={value =>
                        changeTextPreset(value, onStyleChange)
                    }
                />

                <Select
                    value={textObject.fontFamily}
                    options={FONTS_LIST}
                    onChange={value => onStyleChange({
                        fontFamily: value
                    })}
                />

                <div className={styles.propertyGrid}>
                    <div className={styles.propertyField}>
                        <label>Weight</label>
                        <Select
                            value={weightName}
                            options={Object.keys(FONT_WEIGHTS)}
                            title="Weight"
                            searchable={false}
                            isFont={false}
                            onChange={value => onStyleChange({
                                fontWeight: FONT_WEIGHTS[
                                    value as keyof typeof FONT_WEIGHTS
                                ]
                            })}
                        />
                    </div>

                    <div className={styles.propertyField}>
                        <label>Size</label>

                        <TextInput
                            className="inputNumber"
                            type="number"
                            min={2}
                            max={200}
                            value={fontSizeInput}
                            onChange={value => {
                                if (Number(value) > 200) return;

                                setFontSizeInput(value);
                                changeFontSize(Number(value), onStyleChange);
                            }}
                            onFocus={event => event.currentTarget.select()}
                            onBlur={() => setFontSizeInput(String(fontSize))}
                        />
                    </div>
                </div>

                <div className={styles.propertyGrid}>
                    <div className={styles.propertyInput}>
                        <span className={styles.lineHeightIcon} />
                        <input
                            key={`${textObject.id}-${lineHeight}`}
                            defaultValue={`${lineHeight}%`}
                            onBlur={event =>
                                changeLineHeight(event.target.value, onStyleChange)
                            }
                            onKeyDown={event => {
                                if (event.key === 'Enter') {
                                    event.currentTarget.blur();
                                }
                            }}
                        />
                    </div>

                    <div className={styles.propertyInput}>
                        <span className={styles.letterSpacingIcon} />
                        <input
                            key={`${textObject.id}-${letterSpacing}`}
                            defaultValue={`${letterSpacing}%`}
                            onBlur={event =>
                                changeLetterSpacing(event.target.value, onStyleChange)
                            }
                            onKeyDown={event => {
                                if (event.key === 'Enter') {
                                    event.currentTarget.blur();
                                }
                            }}
                        />
                    </div>
                </div>

                <div className={styles.formattingRow}>
                    <Button
                        item={`${styles.boldIcon} ${
                            fontWeight >= 700 ? styles.propertyActive : ''
                        }`}
                        onClick={() => onStyleChange({
                            fontWeight: fontWeight >= 700 ? 400 : 700
                        })}
                    />

                    <Button
                        item={`${styles.italicIcon} ${
                            fontStyle === 'italic' ? styles.propertyActive : ''
                        }`}
                        onClick={() => onStyleChange({
                            fontStyle: fontStyle === 'italic' ? 'normal' : 'italic'
                        })}
                    />

                    <Button
                        item={`${styles.underlineIcon} ${
                            textObject.underline ? styles.propertyActive : ''
                        }`}
                        onClick={() => onStyleChange({
                            underline: !textObject.underline
                        })}
                    />

                    <Button
                        item={`${styles.strikeIcon} ${
                            textObject.strikethrough ? styles.propertyActive : ''
                        }`}
                        onClick={() => onStyleChange({
                            strikethrough: !textObject.strikethrough
                        })}
                    />
                </div>

                <div className={styles.propertyGrid}>
                    <div className={styles.buttonGroup}>
                        <Button
                            item={`${styles.textAlignLeft} ${
                                textAlign === 'left' ? styles.propertyActive : ''
                            }`}
                            onClick={() => onStyleChange({
                                textAlign: 'left'
                            })}
                        />

                        <Button
                            item={`${styles.textAlignCenter} ${
                                textAlign === 'center' ? styles.propertyActive : ''
                            }`}
                            onClick={() => onStyleChange({
                                textAlign: 'center'
                            })}
                        />

                        <Button
                            item={`${styles.textAlignRight} ${
                                textAlign === 'right' ? styles.propertyActive : ''
                            }`}
                            onClick={() => onStyleChange({
                                textAlign: 'right'
                            })}
                        />
                    </div>

                    <div className={styles.buttonGroup}>
                        <Button
                            item={`${styles.listNone} ${
                                listType === 'none' ? styles.propertyActive : ''
                            }`}
                            onClick={() => onStyleChange({
                                listType: 'none'
                            })}
                        />

                        <Button
                            item={`${styles.listBullet} ${
                                listType === 'bullet' ? styles.propertyActive : ''
                            }`}
                            onClick={() => onStyleChange({
                                listType: 'bullet'
                            })}
                        />

                        <Button
                            item={`${styles.listNumber} ${
                                listType === 'number' ? styles.propertyActive : ''
                            }`}
                            onClick={() => onStyleChange({
                                listType: 'number'
                            })}
                        />
                    </div>
                </div>
            </div>

            <div className={styles.textSection}>
                <h3 className={styles.propertyTitle}>Fill</h3>

               <div className={styles.buttonGroup}>
                    <Button
                        item={`${styles.itemColor} ${
                            activeFill === 'solid' ? styles.propertyActive : ''
                        }`}
                        title="Solid"
                        onClick={onOpenTextColor}
                    />

                    <Button
                        item={`${styles.itemGradient} ${
                            activeFill === 'gradient' ? styles.propertyActive : ''
                        }`}
                        title="Gradient"
                        onClick={onOpenTextGradient}
                    />

                    <Button
                        item={`${styles.itemFoto} ${
                            activeFill === 'image' ? styles.propertyActive : ''
                        }`}
                        title="Image"
                        onClick={onOpenTextFill}
                    />
                </div>

                <button
                    type="button"
                    className={styles.textColorField}
                    onClick={onOpenTextColor}
                >
                    <span
                        className={styles.textColorPreview}
                        style={{ backgroundColor: fontColor }}
                    />
                    <span>
                        {fontColor === '#000000' ? 'Black' : fontColor}
                    </span>
                    <span className={styles.chevronIcon} />
                </button>
            </div>

            <div className={styles.textSection}>
                <div className={styles.propertyHeader}>
                    <h3 className={styles.propertyTitle}>Opacity</h3>

                    <div className={styles.opacityInput}>
                        <span className={styles.opacityIcon} />
                        <input
                            key={`${textObject.id}-${opacity}`}
                            defaultValue={`${Math.round(opacity * 100)}%`}
                            onBlur={event =>
                                changeOpacity(event.target.value, onStyleChange)
                            }
                            onKeyDown={event => {
                                if (event.key === 'Enter') {
                                    event.currentTarget.blur();
                                }
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TextProperties;
