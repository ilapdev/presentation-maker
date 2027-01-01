import { useEffect, useRef } from 'react';

import type {
    ChangeEvent,
    KeyboardEvent,
    PointerEvent
} from 'react';

import { useAppDispatch } from '../../store/hooks';
import { setActiveTool } from '../../store/slices/editorSlice';
import { addTextObject } from '../../store/slices/presentationSlice';

import SelectionFrame from '../SelectionFrame/SelectionFrame';
import { useTextDraft } from './hooks/useTextDraft';

import { draftWidth } from '../../domain/geometry';
import type { Position } from '../../domain/geometry';

import {
    DRAFT_MAX_WIDTH,
    DRAFT_MIN_HEIGHT
} from '../../domain/constants';

import styles from './TextPlacement.module.css';

type TextPlacementProps = {
    origin?: Position;
};

function TextPlacement({ origin }: TextPlacementProps) {
    const dispatch = useAppDispatch();

    const inputRef = useRef<HTMLTextAreaElement>(null);
    const draftRef = useRef<HTMLDivElement>(null);
    const layerRef = useRef<HTMLDivElement>(null);

    const isFinishedRef = useRef(false);

    const {
        draftPositionRef,
        isPlacedRef,
        setCursorPosition,
        placeDraft
    } = useTextDraft({
        layerRef,
        draftRef,
        origin: origin ?? { x: 0, y: 0 }
    });

    useEffect(() => {
        focusTextInput();
    }, []);

    function handleTextChange(
        event: ChangeEvent<HTMLTextAreaElement>
    ) {
        const input = event.currentTarget;

        input.style.height = `${DRAFT_MIN_HEIGHT}px`;

        const height = Math.max(
            DRAFT_MIN_HEIGHT,
            input.scrollHeight
        );

        input.style.height = `${height}px`;
    }

    function saveText() {
        const input = inputRef.current;

        if (!input || isFinishedRef.current) return;

        const content = input.value;
        const hasText = content.trim().length > 0;

        if (hasText && !isPlacedRef.current) {
            const isPlaced = placeDraft();

            if (!isPlaced) return;
        }

        isFinishedRef.current = true;

        if (hasText && layerRef.current) {
            const position = draftPositionRef.current;

            dispatch(addTextObject({
                x: position.x,
                y: position.y,
                content,
                width: draftWidth(position.x),
                height: Math.max(
                    DRAFT_MIN_HEIGHT,
                    input.scrollHeight
                ),
                fontFamily: 'Inter',
                fontSize: 32,
                fontColor: '#000000',
                fontWeight: 400,
                textAlign: 'left'
            }));
        }

        dispatch(setActiveTool('move'));
    }

    function cancelText() {
        if (isFinishedRef.current) return;

        isFinishedRef.current = true;

        dispatch(setActiveTool('move'));
    }

    function handlePointerDown(
        event: PointerEvent<HTMLDivElement>
    ) {
        if (
            event.button !== 0 ||
            event.target !== event.currentTarget
        ) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        if (isPlacedRef.current) {
            saveText();
            return;
        }

        setCursorPosition({
            x: event.clientX,
            y: event.clientY
        });

        if (!placeDraft()) return;

        focusTextInput();
    }

    function focusTextInput() {
        const input = inputRef.current;

        if (!input) return;

        input.focus({ preventScroll: true });

        const textLength = input.value.length;

        input.setSelectionRange(textLength, textLength);
    }

    function handleKeyDown(
        event: KeyboardEvent<HTMLTextAreaElement>
    ) {
        event.stopPropagation();

        if (event.nativeEvent.isComposing) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            cancelText();
            return;
        }

        if (
            event.key === 'Enter' &&
            (event.ctrlKey || event.metaKey)
        ) {
            event.preventDefault();
            saveText();
        }
    }

    return (
        <div
            ref={layerRef}
            className={styles.layer}
            onPointerDown={handlePointerDown}
            onClick={event => event.stopPropagation()}
        >
            <div
                ref={draftRef}
                className={styles.draft}
            >
                <div
                    className={styles.frame}
                    aria-hidden="true"
                >
                    <SelectionFrame
                        x={0}
                        y={0}
                        width={DRAFT_MAX_WIDTH}
                        height={DRAFT_MIN_HEIGHT}
                    />
                </div>

                <textarea
                    ref={inputRef}
                    className={styles.input}
                    placeholder="Введите текст"
                    aria-label="Текст слайда"
                    onChange={handleTextChange}
                    onBlur={saveText}
                    onKeyDown={handleKeyDown}
                />
            </div>
        </div>
    );
}

export default TextPlacement;