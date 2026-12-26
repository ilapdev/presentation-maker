import { Fragment, useCallback } from 'react';
import styles from './SlideList.module.css';
import SlidePreview from '../SlidePreview/SlidePreview';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import PanelResizer from '../PanelResizer/PanelResizer';
import PresentationMenu from '../PresentationMenu/PresentationMenu';
import usePanelResize from '../../hooks/usePanelResize';
import { useSlideDrag } from './hooks/useSlideDrag';
import type { SaveStatus } from '../App/hooks/useAutoSave';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    addSlide,
    updatePresentationName,
    setActiveSlide
} from '../../store/slices/presentationSlice';
import {
    getPresentation,
    getActiveSlideIndex
} from '../../store/slices/selectors';


const NO_SELECTED_OBJECTS: string[] = [];

type SlideListProps = {
    onAddSlideFromTemplate: () => void;
    saveStatus: SaveStatus;
    onSave: () => void;
};

function SlideList({
    onAddSlideFromTemplate,
    saveStatus,
    onSave
}: SlideListProps) {
    const dispatch = useAppDispatch();

    const presentation = useAppSelector(getPresentation);
    const activeSlideIndex = useAppSelector(getActiveSlideIndex);

    const leftPanel = usePanelResize(210, 190, 210, 'left');

    const {
        handleSlideMouseDown,
        dragPosition,
        targetSlideId,
        shouldIgnoreClick
    } = useSlideDrag();

    const handleNameChange = useCallback((name: string) => {
        dispatch(updatePresentationName(name));
    }, [dispatch]);

    const addSlideInPresentation = useCallback(() => {
        dispatch(addSlide(undefined));
    }, [dispatch]);

    const handleSlideChange = useCallback((slideId: string) => {
        dispatch(setActiveSlide(slideId));
    }, [dispatch]);

    if (!presentation) return null;

    return (
        <div
            className={styles.container}
            style={{ width: leftPanel.width }}
        >
            <PanelResizer
                side="left"
                isResizing={leftPanel.isResizing}
                onPointerDown={leftPanel.handlePointerDown}
                onPointerMove={leftPanel.handlePointerMove}
                onPointerUp={leftPanel.handlePointerUp}
            />

            <div className={styles.titleSection}>
                <TextInput
                    className="title"
                    value={presentation.name}
                    placeholder="Untitled"
                    onChange={handleNameChange}
                />

                <PresentationMenu
                    presentation={presentation}
                    saveStatus={saveStatus}
                    onSave={onSave}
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
                    const isDragging =
                        dragPosition?.slideId === slide.id;

                    const isTarget =
                        targetSlideId === slide.id;

                    return (
                        <Fragment key={slide.id}>
                            {isDragging && dragPosition && (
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
                                    index === activeSlideIndex
                                        ? styles.selected
                                        : ''
                                } ${
                                    isDragging
                                        ? styles.dragging
                                        : ''
                                } ${
                                    isTarget && !isDragging
                                        ? styles.dragTarget
                                        : ''
                                }`}
                                style={
                                    isDragging && dragPosition
                                        ? {
                                            position: 'fixed',
                                            left: dragPosition.left,
                                            top: dragPosition.top,
                                            width: dragPosition.width,
                                            height: dragPosition.height,
                                            zIndex: 1000,
                                            pointerEvents: 'none'
                                        }
                                        : undefined
                                }
                            >
                                <p className={styles.slideNumber}>
                                    {index + 1}
                                </p>

                                <div
                                    className={styles.slideCard}
                                    onClick={() => {
                                        if (shouldIgnoreClick()) return;

                                        handleSlideChange(slide.id);
                                    }}
                                >
                                    <SlidePreview
                                        size="small"
                                        slide={slide}
                                        selectedObjectId={NO_SELECTED_OBJECTS}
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
