import styles from './SlideList.module.css';
import type { Presentation } from '../../types/presentation';
import SlidePreview from '../SlidePreview/SlidePreview.js';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput.js';
import { useSlideDrag } from '../../hooks/useSlideDrag';
import { Fragment } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { updatePresentationName } from '../../store/slices/presentationSlice';

type SlideListProps = {
    presentation: Presentation
    onClick: (index: number) => void
    onAddSlide: () => void
    activeSlideIndex: number
    onAddSlideFromTemplate: () => void
    onActiveSlideChange: (index: number) => void
}

function SlideList({ 
    presentation,
    onClick,
    onAddSlide,
    activeSlideIndex,
    onAddSlideFromTemplate,
    onActiveSlideChange
}: SlideListProps) {

    const {
        handleSlideMouseDown,
        dragPosition,
        targetSlideId,
        shouldIgnoreClick
    } = useSlideDrag({
        presentation,
        activeSlideIndex,
        onActiveSlideChange
    });

    const dispatch = useAppDispatch();

    const handleNameChange = (name: string) => {
        dispatch(updatePresentationName(name));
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
                    onClick={onAddSlide}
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
                                <p className={styles.slideNumber}>{index + 1}</p>

                                <div
                                    onClick={() => {
                                        if (shouldIgnoreClick()) return;
                                        onClick(index);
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
    )
}

export default SlideList;










