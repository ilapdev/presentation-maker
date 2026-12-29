import { Fragment, useCallback } from 'react';
import { useState } from 'react';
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
    setActiveSlide,
    removeSlides,
    duplicateSlide
} from '../../store/slices/presentationSlice';
import {
    getPresentation,
    getActiveSlideIndex
} from '../../store/slices/selectors';
import type { CSSProperties, MouseEvent } from 'react';
import SlideContextMenu from './SlideContextMenu/SlideContextMenu';


const NO_SELECTED_OBJECTS: string[] = [];

type SlideListProps = {
    onAddSlideFromTemplate: () => void;
    saveStatus: SaveStatus;
    onSave: () => void;
};

type SlideMenuState = {
    slideId: string;
    x: number;
    y: number;
};

function SlideList({
    onAddSlideFromTemplate,
}: SlideListProps) {
    const dispatch = useAppDispatch();

    const presentation = useAppSelector(getPresentation);
    const activeSlideIndex = useAppSelector(getActiveSlideIndex);

    const leftPanel = usePanelResize(190, 190, 210, 'left');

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

    const [slideMenu, setSlideMenu] = useState<SlideMenuState | null>(null);

    const closeSlideMenu = useCallback(() => {
        setSlideMenu(null);
    }, []);

    function openSlideMenu(
        event: MouseEvent<HTMLDivElement>,
        slideId: string
    ) {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.focus();

        dispatch(setActiveSlide(slideId));

        setSlideMenu({
            slideId,
            x: event.clientX,
            y: event.clientY
        });
    }

    function handleDuplicateSlide() {
        if (!slideMenu || !presentation) return;

        dispatch(duplicateSlide(slideMenu.slideId));
        closeSlideMenu();
    }

    function handleDeleteSlide() {
        if (!slideMenu || !presentation) return;
        if (presentation.slides.length <= 1) return;

        const index = presentation.slides.findIndex(
            slide => slide.id === slideMenu.slideId
        );

        if (index === -1) {
            closeSlideMenu();
            return;
        }

        const nextSlide =
            presentation.slides[index + 1] ??
            presentation.slides[index - 1];

        dispatch(removeSlides([slideMenu.slideId]));

        if (nextSlide) {
            dispatch(setActiveSlide(nextSlide.id));
        }

        closeSlideMenu();
    }
    if (!presentation) return null;

    return (
        <div
            className={styles.container}
            style={{
                '--panel-width': `${leftPanel.width}px`
            } as CSSProperties}
        >
            <div className={styles.resizer}>
                <PanelResizer
                    side="left"
                    isResizing={leftPanel.isResizing}
                    onPointerDown={leftPanel.handlePointerDown}
                    onPointerMove={leftPanel.handlePointerMove}
                    onPointerUp={leftPanel.handlePointerUp}
                />
            </div>

            <div className={styles.titleSection}>
                <div className={styles.titleRow}>
                    <TextInput
                        className="title"
                        value={presentation.name}
                        placeholder="Untitled"
                        onChange={handleNameChange}
                    />

                    <PresentationMenu presentation={presentation} />
                </div>

                <div className={styles.subtitle}>Drafts</div>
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
                                onContextMenu={event => openSlideMenu(event, slide.id)}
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
            {slideMenu && (
                <SlideContextMenu
                    x={slideMenu.x}
                    y={slideMenu.y}
                    canDelete={presentation.slides.length > 1}
                    onDuplicate={handleDuplicateSlide}
                    onDelete={handleDeleteSlide}
                    onClose={closeSlideMenu}
                />
            )}
        </div>
    );
}

export default SlideList;
