import styles from './SlidePreview.module.css';
import type { Slide } from '../../types/slide';
import SlideObjectView from '../SlideObject/SlideObject';
import SelectionFrame from '../SelectionFrame/SelectionFrame';
import getStyle from '../../functions/getStyle';
import getSelectionBounds from '../../functions/getSelectionBounds';
import type { SlideObject } from '../../types/objects';
import { forwardRef, useEffect, useRef, useState } from 'react';

const SLIDE_WIDTH = 960;

const NO_OBJECTS: string[] = [];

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
    onReplaceImage?: (objectId: string) => void;
};

const SlidePreview = forwardRef<HTMLDivElement, SlidePreviewProps>(({
    slide,
    size,
    selectedObjectId,
    onObjectClick,
    onEmptyFonClick,
    onObjectMouseDown,
    onTextChange,
    readOnly = false,
    onResizeMouseDown,
    onReplaceImage
}, ref) => {
    const previewRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(0);

    const isThumbnail = size === 'small' || size === 'gallery';

    useEffect(() => {
        if (!isThumbnail || !previewRef.current) {
            return;
        }

        const observer = new ResizeObserver(entries => {
            const entry = entries[0];

            if (entry) {
                setScale(entry.contentRect.width / SLIDE_WIDTH);
            }
        });

        observer.observe(previewRef.current);

        return () => observer.disconnect();
    }, [isThumbnail]);

    const ids = selectedObjectId ?? NO_OBJECTS;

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
                showHoverFrame={
                    size === 'large' &&
                    !readOnly &&
                    !ids.includes(object.id)
                }
                onReplaceImage={
                    readOnly ? undefined : onReplaceImage
                }
            />
        ));
    }

    if (size === 'small' || size === 'gallery') {
        return (
            <div
                ref={previewRef}
                className={styles[size]}
                style={getStyle(slide.background)}
            >
                <div
                    className={styles.scaleBox}
                    style={{
                        transform: `scale(${scale})`,
                        visibility: scale > 0 ? 'visible' : 'hidden'
                    }}
                >
                    {slide.objects.map(object => (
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

    const selectionBounds = getSelectionBounds(slide.objects, ids);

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
                    selectedIds={ids}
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
