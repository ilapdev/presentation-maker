import styles from './SlidePreview.module.css';
import type { Slide } from '../../types/slide';
import SlideObjectView from '../SlideObject/SlideObject';
import SelectionFrame from '../SelectionFrame/SelectionFrame';
import getStyle from '../../functions/getStyle';
import getSelectionBounds from '../../functions/getSelectionBounds';
import type { SlideObject } from '../../types/objects';
import { forwardRef } from 'react';

type SlidePreviewProps = {
    slide: Slide;
    size?: string;
    selectedObjectId?: string[];
    onObjectClick?: (objectId: string, shiftKey: boolean) => void;
    onEmptyFonClick?: () => void;
    onObjectMouseDown?: (id: string, event: React.MouseEvent) => void;
    onResizeMouseDown?: (event: React.MouseEvent<HTMLDivElement>) => void;
    onTextChange?: (objectId: string, content: string) => void;
    readOnly?: boolean;
};

const SlidePreview = forwardRef<HTMLDivElement, SlidePreviewProps>(({
    slide,
    size,
    selectedObjectId = [],
    onObjectClick,
    onEmptyFonClick,
    onObjectMouseDown,
    onTextChange,
    readOnly = false,
    onResizeMouseDown,
}, ref) => {

    const selectionBounds = getSelectionBounds(
        slide.objects,
        selectedObjectId
    );

    function renderObjects() {
        return slide.objects.map((object: SlideObject) => (
            <SlideObjectView
                object={object}
                key={object.id}
                onMouseDown={(event) =>
                    onObjectMouseDown?.(object.id, event)
                }
                onChange={(content) =>
                    onTextChange?.(object.id, content)
                }
                onClick={(event) => {
                    event.stopPropagation();
                    onObjectClick?.(object.id, event.shiftKey);
                }}
                readOnly={readOnly}
            />
        ));
    }

    if (size === 'small') {
        return (
            <div
                className={styles.small}
                style={getStyle(slide.background)}
            >
                <div className={styles.scaleBox}>
                    {slide.objects.map((object) => (
                        <SlideObjectView
                            readOnly={true}
                            object={object}
                            key={object.id}
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div
            className={styles[size ?? 'large']}
            ref={ref}
            onClick={onEmptyFonClick}
            style={getStyle(slide.background)}
        >
            {renderObjects()}

            {selectionBounds && !readOnly && (
                <SelectionFrame
                    x={selectionBounds.x}
                    y={selectionBounds.y}
                    width={selectionBounds.width}
                    height={selectionBounds.height}
                    onResizeMouseDown={onResizeMouseDown}
                />
            )}
        </div>
    );
});

export default SlidePreview;
