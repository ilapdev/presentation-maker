import styles from './SlideProperties.module.css';
import type { Slide } from '../../types/slide';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';

type BackgroundPropertiesProps = {
    slide: Slide;
    gradientColors: string[];
    gradientAngle: number;
    gradientAngleInput: string;
    onGradientAngleInputChange: (value: string) => void;
    onOpenBackgroundColor: () => void;
    onOpenGradientColor: (index: 0 | 1) => void;
    onOpenImage: () => void;
    onClearBackground: () => void;
    onGradientChange: () => void;
    onGradientAngleChange: (angle: number) => void;
};

function BackgroundProperties({
    slide,
    gradientColors,
    gradientAngle,
    gradientAngleInput,
    onGradientAngleInputChange,
    onOpenBackgroundColor,
    onOpenGradientColor,
    onOpenImage,
    onClearBackground,
    onGradientChange,
    onGradientAngleChange
}: BackgroundPropertiesProps) {
    const isGradient = slide.background.type === 'gradient';

    const backgroundColor =
        (slide.background as { color?: string }).color ?? '#FFFFFF';

    return (
        <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Фон</h3>

            <div className={styles.colorRow}>
                <Button
                    item={`${styles.itemNone} ${
                        slide.background.type === 'none' ? styles.active : ''
                    }`}
                    onClick={onClearBackground}
                />
                <Button
                    item={`${styles.itemColor} ${
                        slide.background.type === 'solid' ? styles.active : ''
                    }`}
                    onClick={onOpenBackgroundColor}
                />
                <Button
                    item={`${styles.itemGradient} ${
                        isGradient ? styles.active : ''
                    }`}
                    onClick={onGradientChange}
                />
                <Button
                    item={`${styles.itemFoto} ${
                        slide.background.type === 'image' ? styles.active : ''
                    }`}
                    onClick={onOpenImage}
                />
            </div>

            {slide.background.type === 'solid' && (
                <div
                    className={styles.backgroundPreview}
                    style={{ backgroundColor }}
                />
            )}

            {isGradient && (
                <div className={styles.gradientSection}>
                    <h3 className={styles.sectionTitle}>Градиент</h3>

                    <div
                        className={styles.gradientPreview}
                        onMouseDown={event => event.stopPropagation()}
                        style={{
                            background: `linear-gradient(
                                ${gradientAngle}deg,
                                ${gradientColors[0] ?? '#000000'},
                                ${gradientColors[1] ?? '#FFFFFF'}
                            )`
                        }}
                    />

                    <div className={styles.gradientColors}>
                        <div className={styles.gradientColor}>
                            <span className={styles.colorLabel}>Цвет 1</span>

                            <button
                                type="button"
                                className={styles.colorField}
                                style={{
                                    backgroundColor: gradientColors[0] ?? '#000000'
                                }}
                                onClick={() => onOpenGradientColor(0)}
                            />
                        </div>

                        <div className={styles.gradientColor}>
                            <span className={styles.colorLabel}>Цвет 2</span>

                            <button
                                type="button"
                                className={styles.colorField}
                                style={{
                                    backgroundColor: gradientColors[1] ?? '#FFFFFF'
                                }}
                                onClick={() => onOpenGradientColor(1)}
                            />
                        </div>
                    </div>

                    <div className={styles.angleRow}>
                        <span className={styles.colorLabel}>Угол</span>

                        <div className={styles.angleInput}>
                            <TextInput
                                className="inputNumber"
                                type="number"
                                min={0}
                                max={360}
                                value={gradientAngleInput}
                                onChange={value => {
                                    onGradientAngleInputChange(value);

                                    if (value === '') return;

                                    const angle = Number(value);

                                    if (Number.isInteger(angle)) {
                                        onGradientAngleChange(
                                            Math.min(360, Math.max(0, angle))
                                        );
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default BackgroundProperties;
