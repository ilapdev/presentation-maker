import styles from './SlideList.module.css';
import SlidePreview from '../SlidePreview/SlidePreview.js';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput.js';
import PanelResizer from '../PanelResizer/PanelResizer';
import PresentationMenu from '../PresentationMenu/PresentationMenu';
import usePanelResize from '../../hooks/usePanelResize';
import { useSlideDrag } from './hooks/useSlideDrag.js';
import type { SaveStatus } from '../App/hooks/useAutoSave.js';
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
                                style={isDragging ? {
                                    position: 'fixed',
                                    left: dragPosition.left,
                                    top: dragPosition.top,
                                    width: dragPosition.width,
                                    height: dragPosition.height,
                                    zIndex: 1000,
                                    pointerEvents: 'none'
                                } : undefined}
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