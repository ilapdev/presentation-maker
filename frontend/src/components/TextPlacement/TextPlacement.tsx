import { useLayoutEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { setActiveTool } from '../../store/slices/editorSlice';
import { addTextObject } from '../../store/slices/presentationSlice';
import SelectionFrame from '../SelectionFrame/SelectionFrame';
import styles from './TextPlacement.module.css';

type Position = {
    x: number;
    y: number;
};

let startPosition: Position | null = null;

export function rememberTextClick(event: MouseEvent) {
    startPosition = {
        x: event.clientX,
        y: event.clientY
    };
}

function TextPlacement() {
    const dispatch = useAppDispatch();

    const inputRef = useRef<HTMLTextAreaElement>(null);
    const draftRef = useRef<HTMLDivElement>(null);
    const layerRef = useRef<HTMLDivElement>(null);

    const finishedRef = useRef(false);
    const placedRef = useRef(false);

    const pointRef = useRef<Position>({ x: 0, y: 0 });
    const cursorRef = useRef<Position>({ x: 0, y: 0 });

    
    function updatePosition() {
        const draft = draftRef.current;
        const rect = layerRef.current?.getBoundingClientRect();

        if (!draft || !rect || !rect.width || !rect.height) {
            return;
        }

        const scaleX = rect.width / 960;
        const scaleY = rect.height / 540;

        const cursor = cursorRef.current;

        const inside =
            cursor.x >= rect.left &&
            cursor.x <= rect.right &&
            cursor.y >= rect.top &&
            cursor.y <= rect.bottom;

        if (!placedRef.current && !inside) {
            draft.style.visibility = 'hidden';
            return;
        }

        let x = pointRef.current.x;
        let y = pointRef.current.y;

        if (!placedRef.current) {
            x = (cursor.x + 6 - rect.left) / scaleX;
            y = (cursor.y + 12 - rect.top) / scaleY;

            x = Math.max(0, Math.min(880, x));
            y = Math.max(0, Math.min(484, y));
        }

        draft.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        draft.style.width = Math.min(300, 960 - x) + 'px';
        draft.style.visibility = 'visible';
    }


    useLayoutEffect(() => {
        const layer = layerRef.current;

        if (!layer) return;

        const rect = layer.getBoundingClientRect();

        cursorRef.current = startPosition ?? {
            x: rect.left,
            y: rect.top
        };

        updatePosition();
        inputRef.current?.focus({ preventScroll: true });

        function handlePointerMove(event: PointerEvent) {
            if (placedRef.current) return;

            cursorRef.current = {
                x: event.clientX,
                y: event.clientY
            };

            updatePosition();
        }

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);

        const observer = new ResizeObserver(updatePosition);
        observer.observe(layer);

        return () => {
            observer.disconnect();

            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, []);

    function placeText() {
        if (placedRef.current) return;

        const rect = layerRef.current?.getBoundingClientRect();
        const input = inputRef.current;
        const draft = draftRef.current;

        if (!rect || !rect.width || !rect.height || !input || !draft) {
            return;
        }

        const x = (cursorRef.current.x + 6 - rect.left) * 960 / rect.width;
        const y = (cursorRef.current.y + 12 - rect.top) * 540 / rect.height;

        pointRef.current = {
            x: Math.max(0, Math.min(880, x)),
            y: Math.max(0, Math.min(484, y))
        };

        placedRef.current = true;

        draft.style.width = Math.min(300, 960 - pointRef.current.x) + 'px';
        input.style.pointerEvents = 'auto';

        updatePosition();
    }

    function finishText(cancel = false) {
        const input = inputRef.current;

        if (!input || finishedRef.current) return;

        if (!cancel && input.value.trim() && !placedRef.current) {
            placeText();

            if (!placedRef.current) return;
        }

        finishedRef.current = true;

        if (!cancel && input.value.trim()) {
            dispatch(addTextObject({
                ...pointRef.current,
                content: input.value,
                width: Math.min(300, 960 - pointRef.current.x),
                height: Math.max(56, input.scrollHeight),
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

                if (placedRef.current) {
                    finishText();
                    return;
                }

                cursorRef.current = {
                    x: event.clientX,
                    y: event.clientY
                };

                placeText();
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
                        width={300}
                        height={56}
                    />
                </div>

                <textarea
                    ref={inputRef}
                    className={styles.input}
                    placeholder="Введите текст"
                    aria-label="Текст слайда"
                    onInput={event => {
                        placeText();

                        const input = event.currentTarget;

                        input.style.height = '56px';
                        input.style.height = input.scrollHeight + 'px';
                    }}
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