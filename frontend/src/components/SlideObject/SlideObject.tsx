import { useState, useRef, useEffect } from 'react';
import styles from './SlideObject.module.css';
import type { SlideObject } from '../../types/objects';
import { formatTextList } from '../../functions/objects';
import getTextFillStyle from '../../functions/getTextFillStyle';

type SlideObjectProps = {
    object: SlideObject;
    onClick?: (event: React.MouseEvent<HTMLElement>) => void;
    onChange?: (value: string) => void;
    onMouseDown?: (event: React.MouseEvent<HTMLElement>) => void;
    readOnly?: boolean;
    showHoverFrame?: boolean;
    onReplaceImage?: (objectId: string) => void;
};

function SlideObjectView({
    object,
    onClick,
    onChange,
    onMouseDown,
    readOnly = false,
    showHoverFrame,
    onReplaceImage
}: SlideObjectProps) {
    const [isEditing, setIsEditing] = useState(false);

    const isEditingRef = useRef(false);

    const inputRef = useRef<HTMLDivElement | null>(null);

    function setEditing(value: boolean) {
        isEditingRef.current = value;
        setIsEditing(value);
    }

    useEffect(() => {
        if (!isEditing) return;

        const textElement = inputRef.current;

        if (!textElement) return;

        textElement.focus({ preventScroll: true });

        const selection = window.getSelection();

        if (!selection) return;

        const range = document.createRange();

        range.selectNodeContents(textElement);
        range.collapse(false);

        selection.removeAllRanges();
        selection.addRange(range);
    }, [isEditing]);

    const saveText = () => {
        if (!isEditingRef.current) return;

        setEditing(false);

        onChange?.(inputRef.current?.innerText ?? '');
    };

    const cancelText = () => {
        if (!isEditingRef.current) return;
        setEditing(false);
    };

    let renderedObject: React.ReactNode = null;

    if (object.type === 'text') {
        const textStyle: React.CSSProperties = {
            position: 'absolute',
            left: `${object.x}px`,
            top: `${object.y}px`,
            width: `${object.width}px`,
            minHeight: `${object.height}px`,
            height: 'auto',
            fontFamily: object.fontFamily,
            fontSize: `${object.fontSize}px`,
            fontWeight: object.fontWeight ?? 400,
            fontStyle: object.fontStyle ?? 'normal',
            textAlign: object.textAlign ?? 'left',
            textDecoration: [
                object.underline ? 'underline' : '',
                object.strikethrough ? 'line-through' : ''
            ].join(' ').trim() || 'none',
            lineHeight: `${object.lineHeight ?? 120}%`,
            letterSpacing: `${(object.letterSpacing ?? 0) / 100}em`,
            opacity: object.opacity ?? 1,
            boxSizing: 'border-box',
            padding: '8px',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            border: 'none',
            background: 'transparent',
            ...getTextFillStyle(object)
        };

        renderedObject = (
            <div
                ref={inputRef}
                data-object-id={object.id}
                data-text-object=""
                style={{
                    ...textStyle,
                    cursor: isEditing ? 'text' : 'default'
                }}
                className={
                    showHoverFrame && !isEditing
                        ? styles.hoverFrame
                        : undefined
                }
                contentEditable={isEditing && !readOnly}
                suppressContentEditableWarning
                onClick={(event) => {
                    if (isEditing) return;
                    event.stopPropagation();
                    onClick?.(event);
                }}
                onDoubleClick={(event) => {
                    if (readOnly) return;
                    event.stopPropagation();

                    setEditing(true);
                }}
                onMouseDown={(event) => {
                    if (!isEditing) {
                        onMouseDown?.(event);
                    }
                }}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        event.stopPropagation();

                        cancelText();
                    }

                    if (event.key === 'Enter' && event.ctrlKey) {
                        event.preventDefault();
                        saveText();
                    }
                }}
                onBlur={saveText}
            >
                {isEditing
                    ? object.content ?? ''
                    : formatTextList(object.content ?? '', object.listType)}
            </div>
        );
    }

    if (object.type === 'image') {
        const imageStyle: React.CSSProperties = {
            position: 'absolute',
            left: `${object.x}px`,
            top: `${object.y}px`,
            width: `${object.width}px`,
            height: `${object.height}px`,
            opacity: object.opacity ?? 1
        };

        const hoverClass = showHoverFrame
            ? styles.hoverFrame
            : '';

        if (object.isPlaceholder) {
            return (
                <div
                    data-object-id={object.id}
                    className={`${styles.imagePlaceholder} ${hoverClass}`}
                    style={imageStyle}
                    onClick={event => {
                        event.stopPropagation();
                        onClick?.(event);
                    }}
                    onDoubleClick={event => {
                        if (readOnly) return;

                        event.stopPropagation();
                        onReplaceImage?.(object.id);
                    }}
                    onMouseDown={onMouseDown}
                />
            );
        }

        renderedObject = (
            <img
                data-object-id={object.id}
                className={`${styles.imageObject} ${hoverClass}`}
                style={imageStyle}
                src={object.imageUrl}
                alt=""
                draggable={false}
                onClick={event => {
                    event.stopPropagation();
                    onClick?.(event);
                }}
                onMouseDown={onMouseDown}
                onDoubleClick={event => {
                    if (readOnly) return;

                    event.preventDefault();
                    event.stopPropagation();

                    onReplaceImage?.(object.id);
                }}
            />
        );
    }

    return <>{renderedObject}</>;
}

export default SlideObjectView;
