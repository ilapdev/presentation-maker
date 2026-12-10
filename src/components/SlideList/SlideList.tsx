import styles from './SlideList.module.css';
import SlidePreview from '../SlidePreview/SlidePreview.js';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput.js';
import { useSlideDrag } from '../../hooks/useSlideDrag';
import { Fragment } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import {
    addSlide,
    updatePresentationName,
    setActiveSlide
} from '../../store/slices/presentationSlice';
import {
    getPresentation,
    getActiveSlideIndex
} from '../../store/slices/selectors';

type SlideListProps = {
    onAddSlideFromTemplate: () => void;
};

function SlideList({
    onAddSlideFromTemplate
}: SlideListProps) {
    const dispatch = useAppDispatch();

    const presentation = useAppSelector(getPresentation);
    const activeSlideIndex = useAppSelector(getActiveSlideIndex);

    const {
        handleSlideMouseDown,
        dragPosition,
        targetSlideId,
        shouldIgnoreClick
    } = useSlideDrag();

    if (!presentation) return null;

    const handleNameChange = (name: string) => {
        dispatch(updatePresentationName(name));
    };

    const addSlideInPresentation = () => {
        dispatch(addSlide(undefined));
    };

    const handleSlideChange = (slideId: string) => {
        dispatch(setActiveSlide(slideId));
    };

    return (
        <div className={styles.container}>
            <div className={styles.titleSection}>
                <TextInput
                    className="title"
                    value={presentation.name}
                    placeholder="Название презентации"
                    onChange={handleNameChange}
                />
            </div>

            <div className={styles.addSlideSection}>
                <Button
                    item={styles.newSlideBth}
                    text="New Slide"
                    onClick={onAddSlideFromTemplate}
                />

                <Button
                    onClick={addSlideInPresentation}
                    item={styles.plus}
                />
            </div>

            <div className={styles.slidesList}>
                {presentation.slides.map((slide, index) => {
                    const isDragging = dragPosition?.slideId === slide.id;
                    const isTarget = targetSlideId === slide.id;

                    return (
                        <Fragment key={slide.id}>
                            {isDragging && (
                                <div
                                    className={styles.dragPlaceholder}
                                    style={{
                                        width: dragPosition.width,
                                        height: dragPosition.height
                                    }}
                                />
                            )}

                            <div
                                data-slide-id={slide.id}
                                onMouseDown={(event) =>
                                    handleSlideMouseDown(event, slide.id)
                                }
                                className={`${styles.slideItem} ${
                                    index === activeSlideIndex ? styles.selected : ''
                                } ${
                                    isDragging ? styles.dragging : ''
                                } ${
                                    isTarget && !isDragging ? styles.dragTarget : ''
                                }`}
                                style={isDragging ? {
                                    position: 'fixed',
                                    left: dragPosition.left,
                                    top: dragPosition.top,
                                    width: dragPosition.width,
                                    zIndex: 1000,
                                    pointerEvents: 'none'
                                } : undefined}
                            >
                                <p className={styles.slideNumber}>
                                    {index + 1}
                                </p>

                                <div
                                    onClick={() => {
                                        if (shouldIgnoreClick()) return;
                                        handleSlideChange(slide.id);
                                    }}
                                    className={styles.slideCard}
                                >
                                    <SlidePreview
                                        size="small"
                                        slide={slide}
                                        selectedObjectId={[]}
                                    />
                                </div>
                            </div>
                        </Fragment>
                    );
                })}
            </div>
        </div>
    );
}

export default SlideList;