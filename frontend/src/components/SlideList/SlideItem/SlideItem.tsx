import type { MouseEvent, CSSProperties } from 'react';
import type { Slide } from '../../../types/slide';
import type { SlideDragPosition } from '../hooks/useSlideDrag';

import SlidePreview from '../../SlidePreview/SlidePreview';
import styles from '../SlideList.module.css';

const NO_SELECTED_OBJECTS: string[] = [];

type SlideItemProps = {
    slide: Slide;
    number: number;
    isSelected: boolean;
    isTarget: boolean;
    dragPosition?: SlideDragPosition;
    onSelect: (slideId: string) => void;
    onDragStart: (
        event: MouseEvent<HTMLDivElement>,
        slideId: string
    ) => void;
    onContextMenu: (
        event: MouseEvent<HTMLDivElement>,
        slideId: string
    ) => void;
};

function SlideItem({
    slide,
    number,
    isSelected,
    isTarget,
    dragPosition,
    onSelect,
    onDragStart,
    onContextMenu
}: SlideItemProps) {
    const isDragging = Boolean(dragPosition);

    const className = [
        styles.slideItem,
        isSelected ? styles.selected : '',
        isDragging ? styles.dragging : '',
        isTarget && !isDragging ? styles.dragTarget : ''
    ].filter(Boolean).join(' ');

    const dragStyle: CSSProperties | undefined = dragPosition
        ? {
            position: 'fixed',
            left: dragPosition.left,
            top: dragPosition.top,
            width: dragPosition.width,
            height: dragPosition.height,
            zIndex: 1000,
            pointerEvents: 'none'
        }
        : undefined;

    return (
        <>
            {dragPosition && (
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
                tabIndex={-1}
                className={className}
                style={dragStyle}
                onContextMenu={event =>
                    onContextMenu(event, slide.id)
                }
                onMouseDown={event =>
                    onDragStart(event, slide.id)
                }
            >
                <p className={styles.slideNumber}>
                    {number}
                </p>

                <div
                    className={styles.slideCard}
                    onClick={() => onSelect(slide.id)}
                >
                    <SlidePreview
                        size="small"
                        slide={slide}
                        selectedObjectId={NO_SELECTED_OBJECTS}
                    />
                </div>
            </div>
        </>
    );
}

export default SlideItem;