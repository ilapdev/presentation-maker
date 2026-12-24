
import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getActiveSlide, getPresentation } from '../../store/slices/selectors';
import { clearSlideBackground } from '../../store/slices/presentationSlice';
import { useSlideProperties } from './hooks/useSlideProperties';
import PresentationActions from './PresentationActions';
import ImageFillPanel from './ImageFillPanel';
import TextProperties from './TextProperties';
import BackgroundProperties from './BackgroundProperties';
import ColorPicker from '../ColorPicker/ColorPicker';
import styles from './SlideProperties.module.css';


type SlidePropertiesProps = {
    slideWidth: number;
    slideHeight: number;
};

function SlideProperties({ slideWidth, slideHeight }: SlidePropertiesProps) {
    const dispatch = useAppDispatch();
    const slide = useAppSelector(getActiveSlide);
    const presentation = useAppSelector(getPresentation);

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

    if (!slide || !presentation) return null;

    function chooseColor(type: 'solid' | 'gradient') {
        if (textObject?.imageFill) {
            applyTextStyleChange({ imageFill: undefined });
        }

        openColorPicker(textObject ? 'text' : 'background', type);
    }

    const [isImageOpen, setIsImageOpen] = useState(false);

    function openImagePanel() {
        setIsColorPickerOpen(false);
        setIsImageOpen(true);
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
                <TextProperties
                    textObject={textObject}
                    onStyleChange={applyTextStyleChange}
                    onOpenTextColor={() => chooseColor('solid')}
                    onOpenTextGradient={() => chooseColor('gradient')}
                    onOpenTextFill={openImagePanel}
                    slideWidth={slideWidth}
                    slideHeight={slideHeight}
                />
            ) : (
                <BackgroundProperties
                    slide={slide}
                    onOpenBackgroundColor={() => chooseColor('solid')}
                    onOpenGradient={() => chooseColor('gradient')}
                    onOpenImage={openImagePanel}
                    onClearBackground={() => dispatch(clearSlideBackground())}
                />
            )}

            <ImageFillPanel
                isOpen={isImageOpen}
                isText={Boolean(textObject)}
                onTextImageChange={url => applyTextStyleChange({ imageFill: url })}
                onClose={() => setIsImageOpen(false)}
            />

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
