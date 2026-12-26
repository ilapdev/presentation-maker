import { useState } from 'react';
import type { ReactNode } from 'react';

import styles from './BackgroundProperties.module.css';
import type { Slide } from '../../../types/slide';
import Button from '../../Button/Button';
import getStyle from '../../../functions/getStyle';
import chevronIcon from '../../../assets/images/Play_down.svg';

type BackgroundPropertiesProps = {
    slide: Slide;
    isImageOpen: boolean;
    onOpenBackgroundColor: () => void;
    onOpenGradient: () => void;
    onOpenImage: () => void;
    onClearBackground: () => void;
    imagePanel?: ReactNode;
};

function BackgroundProperties({
    slide,
    isImageOpen,
    onOpenBackgroundColor,
    onOpenGradient,
    onOpenImage,
    onClearBackground,
    imagePanel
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

    function handleBackgroundFieldClick() {
        if (background.type === 'gradient') {
            setActiveIndex(1);
            onOpenGradient();
        } else {
            setActiveIndex(0);
            onOpenBackgroundColor();
        }
    }

    return (
        <div className={styles.section}>
            <div className={styles.backgroundHeader}>
                <h3 className={styles.sectionTitle}>Фон</h3>

                <Button
                    item={styles.minus}
                    title="Clear background"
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
                            title={tool.name}
                            onClick={() => {
                                setActiveIndex(index);
                                tool.onClick();
                            }}
                        />
                    </div>
                ))}
            </div>

            {imagePanel}

            {!isImageOpen &&
                (background.type === 'solid' ||
                    background.type === 'gradient') && (
                    <Button
                        className={styles.backgroundField}
                        title={
                            background.type === 'gradient'
                                ? 'Choose background gradient'
                                : 'Choose background color'
                        }
                        onClick={handleBackgroundFieldClick}
                    >
                        <span
                            className={styles.backgroundSwatch}
                            style={getStyle(background)}
                        />

                        <span className={styles.backgroundValue}>
                            {background.type === 'solid'
                                ? background.color.toUpperCase()
                                : 'Gradient'}
                        </span>

                        <img
                            className={styles.backgroundChevron}
                            src={chevronIcon}
                            alt=""
                        />
                    </Button>
                )}
        </div>
    );
}

export default BackgroundProperties;
