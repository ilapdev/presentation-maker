import styles from './SlideProperties.module.css';
import type { TextObject } from '../../types/objects';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import Select from '../Select/Select';
import { FONTS_LIST } from '../../assets/fonts/FONTS_LIST';

type TextPropertiesProps = {
    textObject: TextObject;
    onStyleChange: (changes: {
        fontFamily?: string;
        fontSize?: number;
    }) => void;
    onOpenTextColor: () => void;
};

function TextProperties({
    textObject,
    onStyleChange,
    onOpenTextColor
}: TextPropertiesProps) {
    const fontSize = textObject.fontSize ?? 16;
    const fontColor = textObject.fontColor ?? '#000000';

    const changeFontSize = (value: number) => {
        const nextValue = Math.max(8, Math.min(200, value));
        onStyleChange({ fontSize: nextValue });
    };

    return (
        <div className={styles.section}>
            <label className={styles.sectionLabel}>Шрифт</label>
            <div className={styles.colorRowTwo}>
                <Select
                    value={textObject.fontFamily ?? 'Arial'}
                    options={FONTS_LIST}
                    onChange={value => onStyleChange({
                        fontFamily: value
                    })}
                />
            </div>

            <div className={styles.sectionTwo}>
                <label className={styles.sectionLabel}>Размер</label>
                <div className={styles.sectionNumber}>
                    <Button
                        item={styles.minus}
                        onClick={() => changeFontSize(fontSize - 1)}
                    />

                    <TextInput
                        className="inputNumber"
                        type="number"
                        value={String(fontSize)}
                        min={8}
                        max={200}
                        onChange={value => {
                            if (value === '') return;
                            changeFontSize(Number(value));
                        }}
                    />

                    <Button
                        item={styles.plus}
                        onClick={() => changeFontSize(fontSize + 1)}
                    />
                </div>

                <div className={styles.sectionThree}>
                    <label className={styles.sectionLabel}>Цвет:</label>
                    <button
                        type="button"
                        className={styles.colorField}
                        style={{ backgroundColor: fontColor }}
                        onClick={onOpenTextColor}
                    />
                </div>
            </div>
        </div>
    );
}

export default TextProperties;
