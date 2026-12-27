import { useEffect } from 'react';
import { useHistoryUI } from './useHistoryUI';

export function useHistoryKeyboard() {
    const { onUndo, onRedo } = useHistoryUI();

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target;
            if (
                event.defaultPrevented ||
                event.isComposing ||
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement ||
                (target instanceof HTMLElement && target.isContentEditable)
            ) {
                return;
            }

            if (!(event.ctrlKey || event.metaKey) || event.repeat) {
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
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onUndo, onRedo]);
}
