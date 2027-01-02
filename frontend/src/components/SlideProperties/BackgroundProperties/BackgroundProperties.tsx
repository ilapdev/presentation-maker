import { useState } from 'react';
import type { ReactNode } from 'react';

import Button from '../../Button/Button';
import type { Slide } from '../../../types/slide';
import getStyle from '../../../functions/getStyle';
import chevronIcon from '../../../assets/images/Dropdown.svg';

import styles from './BackgroundProperties.module.css';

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

    const [hoverIndex, setHoverIndex] = useState<number | null>(null);

    const activeIndex = isImageOpen
        ? 2
        : {
            solid: 0,
            gradient: 1,
            image: 2,
            none: null
        }[background.type];

    const currentIndex = hoverIndex ?? activeIndex;

    const tools = [
        {
            name: 'Color',
            icon: styles.itemColor,
            onClick: onOpenBackgroundColor
        },
        {
            name: 'Gradient',
            icon: styles.itemGradient,
            onClick: onOpenGradient
        },
        {
            name: 'Image',
            icon: styles.itemFoto,
            onClick: onOpenImage
        }
    ];

    let backgroundLabel = 'None';

    switch (background.type) {
        case 'solid':
            backgroundLabel = background.color.toUpperCase();
            break;

        case 'gradient':
            backgroundLabel = 'Gradient';
            break;

        case 'image':
            backgroundLabel = 'Image';
            break;
    }

    function handleBackgroundClick() {
        switch (background.type) {
            case 'image':
                onOpenImage();
                break;

            case 'gradient':
                onOpenGradient();
                break;

            default:
                onOpenBackgroundColor();
        }
    }

    function handleClearBackground() {
        setHoverIndex(null);
        onClearBackground();
    }

    return (
        <div className={styles.section}>
            <div className={styles.backgroundHeader}>
                <h3 className={styles.sectionTitle}>
                    Background
                </h3>

                <Button
                    item={styles.minus}
                    title="Clear background"
                    aria-label="Clear background"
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
                        transform: `translateX(${
                            (currentIndex ?? 0) * 100
                        }%)`
                    }}
                />

                {tools.map((tool, index) => (
                    <div
                        key={tool.name}
                        className={styles.fillTool}
                        onMouseEnter={() => setHoverIndex(index)}
                    >
                        <Button
                            item={tool.icon}
                            title={tool.name}
                            aria-label={tool.name}
                            aria-pressed={activeIndex === index}
                            onClick={tool.onClick}
                        />
                    </div>
                ))}
            </div>

            {isImageOpen ? (
                imagePanel
            ) : (
                <Button
                    className={styles.backgroundField}
                    title={`Edit background: ${backgroundLabel}`}
                    onClick={handleBackgroundClick}
                >
                    <span
                        className={styles.backgroundSwatch}
                        style={getStyle(background)}
                        aria-hidden="true"
                    />

                    <span className={styles.backgroundValue}>
                        {backgroundLabel}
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