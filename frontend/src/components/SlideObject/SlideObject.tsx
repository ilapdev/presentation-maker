import styles from './SlideObject.module.css';
import type { SlideObject } from '../../types/objects';
import { useState, useRef, useEffect } from 'react';
import { formatTextList } from '../../functions/objects';
import getTextFillStyle from '../../functions/getTextFillStyle';

type SlideObjectProps = {
    object: SlideObject;
    onClick?: (event: React.MouseEvent<HTMLElement>) => void;
    onChange?: (value: string) => void;
    onMouseDown?: (event: React.MouseEvent<HTMLElement>) => void;
    readOnly?: boolean;
};

function SlideObjectView({
    object,
    onClick,
    onChange,
    onMouseDown,
    readOnly = false
}: SlideObjectProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [draftText, setDraftText] = useState(
        object.type === 'text' ? object.content ?? '' : ''
    );

    const inputRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
        }
    }, [isEditing]);

    useEffect(() => {
        if (!isEditing && object.type === 'text') {
            setDraftText(object.content ?? '');
        }
    }, [object, isEditing]);

    const saveText = () => {
        if (!isEditing) return;
        const value = inputRef.current?.innerText ?? '';

        onChange?.(value);
        setDraftText(value);
        setIsEditing(false);
    };

    const cancelText = () => {
        const value = object.type === 'text'
            ? object.content ?? ''
            : '';

        setDraftText(value);

        if (inputRef.current) {
            inputRef.current.innerText = value;
        }

        setIsEditing(false);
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
            outline: 'none',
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
                contentEditable={isEditing && !readOnly}
                suppressContentEditableWarning
                onInput={(event) => {
                    const value = event.currentTarget.innerText;
                    setDraftText(value);
                }}
                onClick={(event) => {
                    if (isEditing) return;
                    event.stopPropagation();
                    onClick?.(event);
                }}
                onDoubleClick={(event) => {
                    if (readOnly) return;
                    event.stopPropagation();

                    setDraftText(object.content ?? '');
                    setIsEditing(true);
                }}
                onMouseDown={(event) => {
                    if (!isEditing) {
                        onMouseDown?.(event);
                    }
                }}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        cancelText();
                    }

                    if (event.key === 'Enter' && event.ctrlKey) {
                        event.preventDefault();
                        saveText();
                    }
                }}
                onBlur={saveText}
            >
                { isEditing
                    ? object.content ?? ''
                    : formatTextList(object.content ?? '', object.listType)
                }
            </div>
        );
    }

    if (object.type === 'image') {
        const imageStyle: React.CSSProperties = {
            position: 'absolute',
            left: `${object.x}px`,
            top: `${object.y}px`,
            width: `${object.width}px`,
            height: `${object.height}px`
        };

        renderedObject = (
            
            <img
                data-object-id={object.id}
                className={styles.imageObject}
                style={imageStyle}
                src={object.imageUrl}
                alt="image"
                onClick={onClick}
                onMouseDown={onMouseDown}
            />
        );
    }

    return <>{renderedObject}</>;
}

export default SlideObjectView;
