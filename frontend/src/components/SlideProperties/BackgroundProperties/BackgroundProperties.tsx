import { useState } from 'react';
import styles from './BackgroundProperties.module.css';
import type { Slide } from '../../../types/slide';
import Button from '../../Button/Button';
import getStyle from '../../../functions/getStyle';

type BackgroundPropertiesProps = {
    slide: Slide;
    onOpenBackgroundColor: () => void;
    onOpenGradient: () => void;
    onOpenImage: () => void;
    onClearBackground: () => void;
};

function BackgroundProperties({
    slide,
    onOpenBackgroundColor,
    onOpenGradient,
    onOpenImage,
    onClearBackground
}: BackgroundPropertiesProps) {
    const background = slide.background;

    const [activeIndex, setActiveIndex] = useState<number | null>(
        background.type === 'solid' ? 0 :
        background.type === 'gradient' ? 1 :
        background.type === 'image' ? 2 : null
    );

    const [hoverIndex, setHoverIndex] = useState<number | null>(null);

    const currentIndex = hoverIndex ?? activeIndex;

    const tools = [
        {
            name: 'Color',
            item: styles.itemColor,
            onClick: onOpenBackgroundColor
        },
        {
            name: 'Gradient',
            item: styles.itemGradient,
            onClick: onOpenGradient
        },
        {
            name: 'Image',
            item: styles.itemFoto,
            onClick: onOpenImage
        }
    ];

    function handleClearBackground() {
        setActiveIndex(null);
        setHoverIndex(null);
        onClearBackground();
    }

    return (
        <div className={styles.section}>
            <div className={styles.backgroundHeader}>
                <h3 className={styles.sectionTitle}>Фон</h3>

                <Button
                    item={styles.minus}
                    onClick={handleClearBackground}
                />
            </div>

            <div
                className={styles.fillSwitcher}
                onMouseLeave={() => setHoverIndex(null)}
            >
                <div
                    className={styles.fillIndicator}
                    style={{
                        opacity: currentIndex === null ? 0 : 1,
                        transform: `translateX(${(currentIndex ?? 0) * 100}%)`
                    }}
                />

                {tools.map((tool, index) => (
                    <div
                        key={tool.name}
                        className={styles.fillTool}
                        onMouseEnter={() => setHoverIndex(index)}
                    >
                        <Button
                            item={tool.item}
                            onClick={() => {
                                setActiveIndex(index);
                                tool.onClick();
                            }}
                        />
                    </div>
                ))}
            </div>

            {(background.type === 'solid' ||
                background.type === 'gradient') && (
                <div
                    className={styles.backgroundPreview}
                    style={getStyle(background)}
                    onClick={() => {
                        if (background.type === 'gradient') {
                            setActiveIndex(1);
                            onOpenGradient();
                        } else {
                            setActiveIndex(0);
                            onOpenBackgroundColor();
                        }
                    }}
                />
            )}
        </div>
    );
}

export default BackgroundProperties;