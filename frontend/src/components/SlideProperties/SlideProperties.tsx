
import { useState } from 'react';

import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getActiveSlide, getPresentation } from '../../store/slices/selectors';
import { clearSlideBackground } from '../../store/slices/presentationSlice';
import { useSlideProperties } from './hooks/useSlideProperties';

import TextProperties from './TextProperties/TextProperties';
import BackgroundProperties from './BackgroundProperties/BackgroundProperties';
import ImageFillPanel from './BackgroundProperties/ImageFillPanel';
import PresentationActions from './PresentationActions/PresentationActions';
import ColorPicker from '../ColorPicker/ColorPicker';

import styles from './SlideProperties.module.css';

type SlidePropertiesProps = {
    slideWidth: number;
    slideHeight: number;
};

function SlideProperties({
    slideWidth,
    slideHeight
}: SlidePropertiesProps) {
    const dispatch = useAppDispatch();

    const slide = useAppSelector(getActiveSlide);
    const presentation = useAppSelector(getPresentation);

    const [isImageOpen, setIsImageOpen] = useState(false);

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

    function chooseColor(type: 'solid' | 'gradient') {
        setIsImageOpen(false);

        if (textObject?.imageFill) {
            applyTextStyleChange({
                imageFill: undefined
            });
        }

        openColorPicker(
            textObject ? 'text' : 'background',
            type
        );
    }

    function openImagePanel() {
        setIsColorPickerOpen(false);
        setIsImageOpen(true);
    }

    function closeImagePanel() {
        setIsImageOpen(false);
    }

    function clearBackground() {
        setIsImageOpen(false);
        dispatch(clearSlideBackground());
    }

    if (!slide || !presentation) {
        return null;
    }

    return (
        <div className={styles.container}>
            <PresentationActions presentation={presentation} />

            <div className={styles.slideHeader}>
                <span className={styles.slideName}>
                    {slide.name}
                </span>
            </div>

            {textObject ? (
                <>
                    <TextProperties
                        textObject={textObject}
                        onStyleChange={applyTextStyleChange}
                        onOpenTextColor={() => chooseColor('solid')}
                        onOpenTextGradient={() => chooseColor('gradient')}
                        onOpenTextFill={openImagePanel}
                        slideWidth={slideWidth}
                        slideHeight={slideHeight}
                    />

                    <div className={styles.imageFillSection}>
                        <ImageFillPanel
                            isOpen={isImageOpen}
                            isText
                            imageUrl={textObject.imageFill}
                            onTextImageChange={url => {
                                applyTextStyleChange({
                                    imageFill: url
                                });
                            }}
                            onClose={closeImagePanel}
                        />
                    </div>
                </>
            ) : (
                <BackgroundProperties
                    slide={slide}
                    isImageOpen={isImageOpen}
                    onOpenBackgroundColor={() => chooseColor('solid')}
                    onOpenGradient={() => chooseColor('gradient')}
                    onOpenImage={openImagePanel}
                    onClearBackground={clearBackground}
                    imagePanel={
                        <ImageFillPanel
                            isOpen={isImageOpen}
                            isText={false}
                            imageUrl={
                                slide.background.type === 'image'
                                    ? slide.background.src
                                    : undefined
                            }
                            onTextImageChange={() => {}}
                            onClose={closeImagePanel}
                        />
                    }
                />
            )}

            <ColorPicker
                isOpen={isColorPickerOpen}
                value={currentFill}
                title={colorPickerTitle}
                onChange={handleColorChange}
                onClose={() => setIsColorPickerOpen(false)}
            />
        </div>
    );
}

export default SlideProperties;
