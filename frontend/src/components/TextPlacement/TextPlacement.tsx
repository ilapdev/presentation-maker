import { useLayoutEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { setActiveTool } from '../../store/slices/editorSlice';
import { addTextObject } from '../../store/slices/presentationSlice';
import SelectionFrame from '../SelectionFrame/SelectionFrame';
import { useTextDraft } from './hooks/useTextDraft';
import { useTextareaAutosize } from './hooks/useTextareaAutosize';
import { draftWidth } from '../../domain/geometry';
import {
    SLIDE_WIDTH,
    DRAFT_MAX_WIDTH,
    DRAFT_MIN_HEIGHT
} from '../../domain/constants';
import styles from './TextPlacement.module.css';

type TextPlacementProps = {
    origin?: { x: number; y: number };
};

function TextPlacement({ origin }: TextPlacementProps) {
    const dispatch = useAppDispatch();

    const inputRef = useRef<HTMLTextAreaElement>(null);
    const draftRef = useRef<HTMLDivElement>(null);
    const layerRef = useRef<HTMLDivElement>(null);

    const finishedRef = useRef(false);
    const placedRef = useRef(false);

    const {
        pointRef,
        placedRef: isPlacedRef,
        setCursor,
        place,
        update
    } = useTextDraft({ layerRef, draftRef, origin: origin ?? { x: 0, y: 0 } });

    const autosize = useTextareaAutosize(DRAFT_MIN_HEIGHT);

    useLayoutEffect(() => {
        update();
        inputRef.current?.focus({ preventScroll: true });
    }, [update]);

    function finishText(cancel = false) {
        const input = inputRef.current;

        if (!input || finishedRef.current) return;

        if (!cancel && input.value.trim() && !isPlacedRef.current) {
            place();

            if (!isPlacedRef.current) return;
        }

        finishedRef.current = true;

        const rect = layerRef.current?.getBoundingClientRect();

        if (!cancel && input.value.trim() && rect) {
            const scale = rect.width / SLIDE_WIDTH;

            dispatch(addTextObject({
                ...pointRef.current,
                content: input.value,
                width: draftWidth(pointRef.current.x),
                height: Math.max(DRAFT_MIN_HEIGHT, input.scrollHeight / scale),
                fontFamily: 'Inter',
                fontSize: 32,
                fontColor: '#000000',
                fontWeight: 400,
                textAlign: 'left'
            }));
        }

        dispatch(setActiveTool('move'));
    }

    return (
        <div
            ref={layerRef}
            className={styles.layer}
            onPointerDown={event => {
                if (
                    event.button !== 0 ||
                    event.target !== event.currentTarget
                ) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();

                if (isPlacedRef.current) {
                    finishText();
                    return;
                }

                setCursor({ x: event.clientX, y: event.clientY });
                place();
                inputRef.current?.focus({ preventScroll: true });
            }}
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
                    onInput={event => autosize(event.currentTarget)}
                    onBlur={() => finishText()}
                    onKeyDown={event => {
                        event.stopPropagation();

                        if (event.nativeEvent.isComposing) return;

                        if (event.key === 'Escape') {
                            event.preventDefault();
                            finishText(true);
                        }

                        if (
                            event.key === 'Enter' &&
                            (event.ctrlKey || event.metaKey)
                        ) {
                            event.preventDefault();
                            finishText();
                        }
                    }}
                />
            </div>
        </div>
    );
}

export default TextPlacement;