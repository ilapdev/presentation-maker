import { useLayoutEffect, useRef } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { setActiveTool } from '../../store/slices/editorSlice';
import { addTextObject } from '../../store/slices/presentationSlice';
import SelectionFrame from '../SelectionFrame/SelectionFrame';
import styles from './TextPlacement.module.css';

export default function TextPlacement() {
    const dispatch = useAppDispatch();
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const finished = useRef(false);
    const placed = useRef(false);
    const draftRef = useRef<HTMLDivElement>(null);
    const point = useRef({ x: 100, y: 100 });

    useLayoutEffect(() => {
        inputRef.current?.focus({ preventScroll: true });
    }, []);

    function place() {
        placed.current = true;

        if (inputRef.current) {
            inputRef.current.style.pointerEvents = 'auto';
        }
    }

    function followPointer(event: React.PointerEvent<HTMLDivElement>) {
        const draft = draftRef.current;
        if (placed.current || !draft) return;

        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const x = (event.clientX - rect.left) * 960 / rect.width;
        const y = (event.clientY - rect.top) * 540 / rect.height;

        point.current.x = Math.max(0, Math.min(880, Math.round(x)));
        point.current.y = Math.max(0, Math.min(484, Math.round(y)));

        draft.style.transform = `translate3d(${point.current.x}px, ${point.current.y}px, 0)`;
        draft.style.width = Math.min(300, 960 - point.current.x) + 'px';
    }

    function finish(cancel = false) {
        const input = inputRef.current;
        if (!input || finished.current) return;

        finished.current = true;

        if (!cancel && input.value.trim()) {
            dispatch(addTextObject({
                ...point.current,
                content: input.value,
                width: Math.min(300, 960 - point.current.x),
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
            className={styles.layer}
            onPointerMove={followPointer}
            onPointerDown={event => {
                if (event.button !== 0 || event.target !== event.currentTarget) return;

                event.preventDefault();
                event.stopPropagation();

                if (placed.current) {
                    finish();
                    return;
                }

                followPointer(event);
                place();
                inputRef.current?.focus({ preventScroll: true });
            }}
            onClick={event => event.stopPropagation()}
        >
            <div ref={draftRef} className={styles.draft}>
                <div className={styles.frame} aria-hidden="true">
                    <SelectionFrame x={0} y={0} width={300} height={56} />
                </div>

                <textarea
                    ref={inputRef}
                    className={styles.input}
                    placeholder="Введите текст"
                    aria-label="Текст слайда"
                    onInput={event => {
                        place();
                        const input = event.currentTarget;
                        input.style.height = '56px';
                        input.style.height = input.scrollHeight + 'px';

                    }}
                    onBlur={() => finish()}
                    onKeyDown={event => {
                        event.stopPropagation();
                        if (event.nativeEvent.isComposing) return;

                        if (event.key === 'Escape') {
                            event.preventDefault();
                            finish(true);
                        }

                        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                            event.preventDefault();
                            finish();
                        }
                    }}
                />
            </div>
        </div>
    );
}
