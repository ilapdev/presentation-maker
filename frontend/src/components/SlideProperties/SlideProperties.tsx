import { useState } from 'react';

import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    getActiveSlide,
    getPresentation,
    getComments,
    getActiveTool
} from '../../store/slices/selectors';

import { clearSlideBackground } from '../../store/slices/presentationSlice';
import { setActiveTool } from '../../store/slices/editorSlice';
import { useSlideProperties } from './hooks/useSlideProperties';

import TextProperties from './TextProperties/TextProperties';
import BackgroundProperties from './BackgroundProperties/BackgroundProperties';
import ImageFillPanel from './BackgroundProperties/ImageFillPanel/ImageFillPanel';
import PresentationActions from './PresentationActions/PresentationActions';
import ColorPicker from '../ColorPicker/ColorPicker';

import styles from './SlideProperties.module.css';
import { setActiveSlide } from '../../store/slices/presentationSlice';
import { openCommentFromSidebar } from '../../store/slices/editorSlice';

type SlidePropertiesProps = {
    slideWidth: number;
    slideHeight: number;
};

type PanelTab = 'design' | 'comments';

function SlideProperties({
    slideWidth,
    slideHeight
}: SlidePropertiesProps) {
    const dispatch = useAppDispatch();

    const slide = useAppSelector(getActiveSlide);
    const presentation = useAppSelector(getPresentation);
    const comments = useAppSelector(getComments);
    const activeTool = useAppSelector(getActiveTool);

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

    const presentationComments = comments
        .filter(comment =>
            comment.presentationId === presentation.id &&
            comment.parentId === null &&
            !comment.resolved &&
            presentation.slides.some(
                item => item.id === comment.slideId
            )
        )
        .sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt)
        );

    function navigateToComment(commentId: string, slideId: string) {
        if (!slide) {
            return;
        }

        if (slide.id !== slideId) {
            dispatch(setActiveSlide(slideId));
        }

        dispatch(openCommentFromSidebar({
            commentId,
            slideId
        }));
    }
    return (
        <div className={styles.container}>
            <PresentationActions presentation={presentation} />

            <div className={styles.tabs}>
                <button
                    type="button"
                    className={`${styles.tab} ${
                        activeTab === 'design' ? styles.activeTab : ''
                    }`}
                    aria-pressed={activeTab === 'design'}
                    onClick={() => changeTab('design')}
                >
                    Design
                </button>

                <button
                    type="button"
                    className={`${styles.tab} ${
                        activeTab === 'comments' ? styles.activeTab : ''
                    }`}
                    aria-pressed={activeTab === 'comments'}
                    onClick={() => changeTab('comments')}
                >
                    Комментарии
                </button>
            </div>

            <div className={styles.slideHeader}>
                <span className={styles.slideName}>
                    {slide.name}
                </span>
            </div>

            <div className={styles.panelContent}>
                {activeTab === 'design' ? (
                    textObject ? (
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
                    )
                ) : (
                    
                    
                <div className={styles.commentsSection}>
                    {presentationComments.length === 0 ? (
                        <p className={styles.emptyComments}>
                            В презентации пока нет комментариев.
                        </p>
                    ) : (
                        <div className={styles.commentsList}>
                            {presentationComments.map((comment, index) => {
                                const author = comment.authorEmail || 'User';

                                const commentSlide = presentation.slides.find(
                                    item => item.id === comment.slideId
                                );

                                return (
                                    <button
                                        key={comment.id}
                                        type="button"
                                        className={styles.commentItem}
                                        onClick={() => navigateToComment(
                                            comment.id,
                                            comment.slideId
                                        )}
                                    >
                                        <div className={styles.commentAvatar}>
                                            {author.charAt(0).toUpperCase()}
                                        </div>

                                        <div className={styles.commentContent}>
                                            <span className={styles.commentMeta}>
                                                #{presentationComments.length - index}
                                                {' · '}
                                                {commentSlide?.name ?? 'Слайд'}
                                            </span>

                                            <span className={styles.commentAuthor}>
                                                {author.split('@')[0]}
                                            </span>

                                            <p className={styles.commentText}>
                                                {comment.text}
                                            </p>
                                        </div>
                                    </button>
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
