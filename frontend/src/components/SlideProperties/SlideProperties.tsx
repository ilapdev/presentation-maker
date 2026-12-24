import ShareButton from '../ShareButton/ShareButton';
import { uploadSlideImage } from '../../services/storage';
import { setToast } from '../../store/slices/uiSlice';
import { getPresentation } from '../../store/slices/selectors';
import actions from './Actions.module.css';
import { useEffect, useState, useRef } from 'react';
import styles from './SlideProperties.module.css';
import Button from '../Button/Button';
import ColorPicker from '../ColorPicker/ColorPicker';
import TextProperties from './TextProperties';
import BackgroundProperties from './BackgroundProperties';
import UserProfile from '../UserProfile/UserProfile';
import { useSlideProperties } from './hooks/useSlideProperties';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    clearSlideBackground,
    setSlideBackgroundImage,
    setActiveSlide,
    setPreviewMode
} from '../../store/slices/presentationSlice';
import { getActiveSlide } from '../../store/slices/selectors';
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

    const presentation = useAppSelector(getPresentation);
    const [menu, setMenu] = useState(false);
    const playRef = useRef<HTMLDivElement>(null);
    const [showImage, setShowImage] = useState(false);
    const [busy, setBusy] = useState(false);
    const target = JSON.stringify([presentation?.id, slide?.id, textObject?.id]);
    const current = useRef(target);

    useEffect(() => {
        current.current = target;
        setShowImage(false);
        return () => { current.current = ''; };
    }, [target]);

    useEffect(() => {
        if (!menu) return;

        function close(event: MouseEvent) {
            if (!playRef.current?.contains(event.target as Node)) setMenu(false);
        }

        function escape(event: KeyboardEvent) {
            if (event.key === 'Escape') setMenu(false);
        }

        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', escape);
        return () => {
            document.removeEventListener('mousedown', close);
            document.removeEventListener('keydown', escape);
        };
    }, [menu]);

    if (!slide || !presentation) return null;

    function openImageWindow() {
        setIsColorPickerOpen(false);
        setShowImage(true);
    }

    function chooseColor(type: 'solid' | 'gradient') {
        setShowImage(false);
        if (textObject?.imageFill) applyTextStyleChange({ imageFill: undefined });
        openColorPicker(textObject ? 'text' : 'background', type);
    }

    function handleClearBackground() {
        setShowImage(false);
        dispatch(clearSlideBackground());
    }

    async function handleBackgroundImageChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file || busy) return;

        setBusy(true);
        try {
            const url = await uploadSlideImage(file);
            if (current.current !== target) return;
            if (textObject) applyTextStyleChange({ imageFill: url });
            else dispatch(setSlideBackgroundImage(url));
        } catch {
            dispatch(setToast({ message: 'Image upload failed', type: 'error' }));
        } finally {
            setBusy(false);
        }
    }

    function play(first: boolean) {
        setMenu(false);
        const start = presentation?.slides[0];
        if (first && start) dispatch(setActiveSlide(start.id));
        dispatch(setPreviewMode(true));
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <UserProfile />

                <div className={styles.presentationActions}>
                    <div ref={playRef} className={actions.play}>
                        <Button className={styles.playButton} title="Present" onClick={() => play(false)}>
                            <img className={styles.playImage} src={playIcon} alt="" />
                        </Button>
                        <button type="button" aria-label="Play options" aria-expanded={menu}
                            onClick={() => setMenu(previous => !previous)}>
                            <img className={styles.playChevron} src={chevronIcon} alt="" />
                        </button>
                        {menu && (
                            <div className={actions.menu}>
                                <button type="button" onClick={() => play(true)}>From beginning</button>
                                <button type="button" onClick={() => play(false)}>From current slide</button>
                            </div>
                        )}
                    </div>
                    <ShareButton key={presentation.id} id={presentation.id} className={styles.shareButton} />
                </div>
            </div>

            <div className={styles.slideHeader}>
                <span className={styles.slideName}>
                    {slide.name}
                </span>
            </div>

            {textObject ? (
                <TextProperties
                    textObject={textObject}
                    onStyleChange={applyTextStyleChange}
                    onOpenTextColor={() =>
                        chooseColor('solid')
                    }
                    onOpenTextGradient={() =>
                        chooseColor('gradient')
                    }
                    onOpenTextFill={openImageWindow}
                    slideWidth={slideWidth}
                    slideHeight={slideHeight}
                />
            ) : (
                <BackgroundProperties
                    slide={slide}
                    onOpenBackgroundColor={() =>
                        chooseColor('solid')
                    }
                    onOpenGradient={() =>
                        chooseColor('gradient')
                    }
                    onOpenImage={openImageWindow}
                    onClearBackground={handleClearBackground}
                />
            )}

            {showImage && (
                <div className={actions.panel}>
                    <div className={actions.panelHeader}>
                        <span>Image fill</span>
                        <button type="button" aria-label="Close image fill"
                            onClick={() => setShowImage(false)}>Г—</button>
                    </div>
                    <button type="button" className={actions.grid}
                        disabled={busy} onClick={() => imageInputRef.current?.click()}>
                        <span>{busy ? 'UploadingвЂ¦' : 'Choose image'}</span>
                    </button>

                </div>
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