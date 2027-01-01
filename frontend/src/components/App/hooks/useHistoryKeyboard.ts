import { useEffect } from 'react';
import { useHistoryUI } from './useHistoryUI';

export function useHistoryKeyboard() {
    const { onUndo, onRedo } = useHistoryUI();

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            const target = event.target;

            const isTextInput =
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement ||
                (target instanceof HTMLElement && target.isContentEditable);

            if (
                event.defaultPrevented ||
                event.isComposing ||
                isTextInput
            ) {
                return;
            }

            const isControlPressed = event.ctrlKey || event.metaKey;

            if (!isControlPressed || event.repeat) {
                return;
            }

            if (event.code === 'KeyZ') {
                event.preventDefault();

                if (event.shiftKey) {
                    onRedo();
                } else {
                    onUndo();
                }
            }

            if (event.code === 'KeyY') {
                event.preventDefault();
                onRedo();
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onUndo, onRedo]);
}