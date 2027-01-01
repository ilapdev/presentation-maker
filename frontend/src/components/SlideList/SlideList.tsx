import type { CSSProperties } from 'react';

import SlideListHeader from './SlideListHeader/SlideListHeader';
import SlideItem from './SlideItem/SlideItem';
import SlideContextMenu from './SlideContextMenu/SlideContextMenu';
import PanelResizer from '../PanelResizer/PanelResizer';

import usePanelResize from '../../hooks/usePanelResize';
import { useSlideDrag } from './hooks/useSlideDrag';
import useSlideMenu from './hooks/useSlideMenu';

import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setActiveSlide } from '../../store/slices/presentationSlice';

import {
    getPresentation,
    getActiveSlideIndex
} from '../../store/slices/selectors';

import styles from './SlideList.module.css';

type SlideListProps = {
    onAddSlideFromTemplate: () => void;
};

function SlideList({
    onAddSlideFromTemplate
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

    const {
        slideMenu,
        openSlideMenu,
        closeSlideMenu,
        handleDuplicateSlide,
        handleDeleteSlide
    } = useSlideMenu();

    function handleSlideChange(slideId: string) {
        if (shouldIgnoreClick()) return;

        dispatch(setActiveSlide(slideId));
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

            <SlideListHeader
                presentation={presentation}
                onAddSlideFromTemplate={onAddSlideFromTemplate}
            />

            <div className={styles.slidesList}>
                {presentation.slides.map((slide, index) => (
                    <SlideItem
                        key={slide.id}
                        slide={slide}
                        number={index + 1}
                        isSelected={index === activeSlideIndex}
                        isTarget={targetSlideId === slide.id}
                        dragPosition={
                            dragPosition?.slideId === slide.id
                                ? dragPosition
                                : undefined
                        }
                        onSelect={handleSlideChange}
                        onDragStart={handleSlideMouseDown}
                        onContextMenu={openSlideMenu}
                    />
                ))}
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