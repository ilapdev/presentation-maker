import { useState, useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    getActiveSlide,
    getActiveSlideIndex,
    getPresentation,
    getComments
} from '../../store/slices/selectors';

import { clearSlideBackground, setActiveSlide } from '../../store/slices/presentationSlice';
import { openCommentFromSidebar } from '../../store/slices/editorSlice';
import { useSlideProperties } from './hooks/useSlideProperties';

import Button from '../Button/Button';
import TextProperties from './TextProperties/TextProperties';
import BackgroundProperties from './BackgroundProperties/BackgroundProperties';
import ImageFillPanel from './BackgroundProperties/ImageFillPanel/ImageFillPanel';
import PresentationActions from './PresentationActions/PresentationActions';
import ColorPicker from '../ColorPicker/ColorPicker';

import styles from './SlideProperties.module.css';

type SlidePropertiesProps = {
    slideWidth: number;
    slideHeight: number;
};

type PanelTab = 'design' | 'comments';

function SlideProperties({ slideWidth, slideHeight }: SlidePropertiesProps) {
    const dispatch = useAppDispatch();

    const slide = useAppSelector(getActiveSlide);
    const presentation = useAppSelector(getPresentation);
    const comments = useAppSelector(getComments);
    const activeSlideIndex = useAppSelector(getActiveSlideIndex);

    const [activeTab, setActiveTab] = useState<PanelTab>('design');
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

    useEffect(() => {
        setIsImageOpen(false);
        setIsColorPickerOpen(false);
    }, [slide?.id, textObject?.id, setIsColorPickerOpen]);

    function changeTab(tab: PanelTab) {
        setActiveTab(tab);
        setIsImageOpen(false);
        setIsColorPickerOpen(false);
    }

    function chooseColor(type: 'solid' | 'gradient') {
        setIsImageOpen(false);

        if (textObject?.imageFill) {
            applyTextStyleChange({
                imageFill: undefined
            });
        }

        openColorPicker(textObject ? 'text' : 'background', type);
    }

    function openImagePanel() {
        setIsColorPickerOpen(false);
        setIsImageOpen(true);
    }

    function closeImagePanel() {
        setIsImageOpen(false);
    }

    function clearBackground() {
        setIsColorPickerOpen(false);
        setIsImageOpen(false);
        dispatch(clearSlideBackground());
    }

    if (!slide || !presentation) {
        return null;
    }

    const slideNames = new Map(
        presentation.slides.map((slide, index) => [
            slide.id,
            `Слайд ${index + 1}`
        ])
    );
    const presentationComments =
        activeTab === 'comments'
            ? comments
                  .filter(
                      comment =>
                          comment.presentationId === presentation.id &&
                          comment.parentId === null &&
                          !comment.resolved &&
                          slideNames.has(comment.slideId)
                  )
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            : [];

    const currentSlideId = slide.id;

    function navigateToComment(commentId: string, slideId: string) {
        if (currentSlideId !== slideId) {
            dispatch(setActiveSlide(slideId));
        }

        dispatch(
            openCommentFromSidebar({
                commentId,
                slideId
            })
        );
    }

    return (
        <div className={styles.container}>
            <PresentationActions presentation={presentation} />

            <div className={styles.tabs}>
                <Button
                    className={`${styles.tab} ${activeTab === 'design' ? styles.activeTab : ''}`}
                    aria-pressed={activeTab === 'design'}
                    onClick={() => changeTab('design')}
                >
                    Design
                </Button>

                <Button
                    className={`${styles.tab} ${activeTab === 'comments' ? styles.activeTab : ''}`}
                    aria-pressed={activeTab === 'comments'}
                    onClick={() => changeTab('comments')}
                >
                    Comments
                </Button>
            </div>

            <div className={styles.slideHeader}>
                <span className={styles.slideName}>
                    Слайд {activeSlideIndex + 1}
                </span>
            </div>

            <div className={styles.panelContent}>
                {activeTab === 'design' ? (
                    textObject ? (
                        <>
                            <TextProperties
                                textObject={textObject}
                                isImageOpen={isImageOpen}
                                onStyleChange={applyTextStyleChange}
                                onOpenTextColor={() => chooseColor('solid')}
                                onOpenTextGradient={() => chooseColor('gradient')}
                                onOpenTextFill={openImagePanel}
                                slideWidth={slideWidth}
                                slideHeight={slideHeight}
                            />

                            <div className={styles.imageFillSection}>
                                <ImageFillPanel
                                    key={JSON.stringify([slide.id, textObject.id])}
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
                            key={slide.id}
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
                                    onClose={closeImagePanel}
                                />
                            }
                        />
                    )
                ) : (
                    <div className={styles.commentsSection}>
                        {presentationComments.length === 0 ? (
                            <p className={styles.emptyComments}>
                                На данный момент коментариев нет
                            </p>
                        ) : (
                            <div className={styles.commentsList}>
                                {presentationComments.map((comment, index) => {
                                    const author = comment.authorEmail || 'User';

                                    return (
                                        <Button
                                            key={comment.id}

                                            className={styles.commentItem}
                                            onClick={() =>
                                                navigateToComment(comment.id, comment.slideId)
                                            }
                                        >
                                            <span className={styles.commentAvatar}>
                                                {author.charAt(0).toUpperCase()}
                                            </span>

                                            <span className={styles.commentContent}>
                                                <span className={styles.commentMeta}>
                                                    #{presentationComments.length - index}
                                                    {' · '}
                                                    {slideNames.get(comment.slideId)}
                                                </span>

                                                <span className={styles.commentAuthor}>
                                                    {author.split('@')[0]}
                                                </span>

                                                <span className={styles.commentText}>
                                                    {comment.text}
                                                </span>
                                            </span>
                                        </Button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <ColorPicker
                isOpen={isColorPickerOpen && activeTab === 'design'}
                value={currentFill}
                title={colorPickerTitle}
                onChange={handleColorChange}
                onClose={() => setIsColorPickerOpen(false)}
            />
        </div>
    );
}

export default SlideProperties;
