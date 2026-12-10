import { useRef } from 'react';
import styles from './SlideProperties.module.css';
import Button from '../Button/Button';
import ColorPicker from '../ColorPicker/ColorPicker';
import TextProperties from './TextProperties';
import BackgroundProperties from './BackgroundProperties';
import { useSlideProperties } from '../../hooks/useSlideProperties';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    clearSlideBackground,
    setSlideBackgroundImage,
    setPreviewMode
} from '../../store/slices/presentationSlice';
import {
    getPresentation,
    getActiveSlide
} from '../../store/slices/selectors';
import { savePresentation } from '../../functions/presentation';
import UserProfile from '../UserProfile/UserProfile';
import playIcon from '../../assets/images/play_p.svg';
import chevronIcon from '../../assets/images/Play_down.svg';

type SlidePropertiesProps = {
    slideWidth: number;
    slideHeight: number;
};

function SlideProperties({
    slideWidth,
    slideHeight
}: SlidePropertiesProps) {
    const dispatch = useAppDispatch();

    const presentation = useAppSelector(getPresentation);
    const slide = useAppSelector(getActiveSlide);

    const imageInputRef = useRef<HTMLInputElement>(null);

    const {
        textObject,
        applyTextStyleChange,
        openColorPicker,
        handleColorChange,
        currentFill,
        colorPickerTitle,
        isColorPickerOpen,
        setIsColorPickerOpen
    } = useSlideProperties();

    if (!slide) return null;

    const openImageWindow = () => {
        imageInputRef.current?.click();
    };

    function handleClearBackground() {
        dispatch(clearSlideBackground());
    }

    function handleBackgroundImageChange(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        const file = event.target.files?.[0];

        if (!file) return;

        const imageUrl = URL.createObjectURL(file);

        dispatch(setSlideBackgroundImage(imageUrl));
    }

    const savePresentationInProject = () => {
        if (!presentation) return;

        const json = JSON.stringify(presentation, null, 4);

        const blob = new Blob([json], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');

        link.href = url;
        link.download = `${presentation.name}.json`;
        link.click();

        URL.revokeObjectURL(url);
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerActions}>
                    <UserProfile />

                    <div className={styles.presentationActions}>
                        <Button
                            className={styles.playButton}
                            onClick={() => dispatch(setPreviewMode(true))}
                            title="Present"
                        >
                            <img src={playIcon} alt="" />
                            <img src={chevronIcon} alt="" />
                        </Button>

                        <Button
                            className={styles.shareButton}
                            text="Share"
                            disabled
                        />
                    </div>
                </div>
            </div>

            <div className={styles.slideHeader}>
                <span className={styles.slideName}>
                    {slide.name}
                </span>

                <Button
                    item={styles.saveIcon}
                    onClick={savePresentationInProject}
                />
            </div>

            {textObject ? (
                <TextProperties
                    textObject={textObject}
                    onStyleChange={applyTextStyleChange}
                    onOpenTextColor={() =>
                        openColorPicker('text', 'solid')
                    }
                    onOpenTextGradient={() =>
                        openColorPicker('text', 'gradient')
                    }
                    onOpenTextFill={() =>
                        openColorPicker('text')
                    }
                    slideWidth={slideWidth}
                    slideHeight={slideHeight}
                />
            ) : (
                <BackgroundProperties
                    slide={slide}
                    onOpenBackgroundColor={() =>
                        openColorPicker('background', 'solid')
                    }
                    onOpenGradient={() =>
                        openColorPicker('background', 'gradient')
                    }
                    onOpenImage={openImageWindow}
                    onClearBackground={handleClearBackground}
                />
            )}

            <ColorPicker
                isOpen={isColorPickerOpen}
                value={currentFill}
                title={colorPickerTitle}
                onChange={handleColorChange}
                onClose={() => setIsColorPickerOpen(false)}
            />

            <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleBackgroundImageChange}
                hidden
            />
        </div>
    );
}

export default SlideProperties;