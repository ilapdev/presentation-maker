import Button from '../../Button/Button';
import TextInput from '../../TextInput/TextInput';
import Select from '../../Select/Select';
import TextNumberField from './TextNumberField/TextNumberField';
import TextFill from './TextFill/TextFill';
import useTextProperties from './hooks/useTextProperties';

import type { TextObject } from '../../../types/objects';
import type { TextStyleChanges } from '../../../functions/objects';

import { FONTS_LIST } from '../../../assets/fonts/FONTS_LIST';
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

    const isBold = (textObject.fontWeight ?? 400) >= 700;
    const isItalic = textObject.fontStyle === 'italic';

    const textAlign = textObject.textAlign ?? 'left';
    const listType = textObject.listType ?? 'none';
    const lineHeight = textObject.lineHeight ?? 120;
    const letterSpacing = textObject.letterSpacing ?? 0;
    const opacity = textObject.opacity ?? 1;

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
                        <span>Weight</span>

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
                        <span>Size</span>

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
                        aria-pressed={textObject.underline ?? false}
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
                        aria-pressed={textObject.strikethrough ?? false}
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

            <TextFill
                textObject={textObject}
                isImageOpen={isImageOpen}
                onOpenColor={onOpenTextColor}
                onOpenGradient={onOpenTextGradient}
                onOpenImage={onOpenTextFill}
            />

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