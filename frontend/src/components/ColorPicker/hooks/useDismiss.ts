import { useEffect } from 'react';
import type { RefObject } from 'react';

type UseDismissOptions = {
    isActive: boolean;
    containerRef: RefObject<HTMLElement | null>;
    triggerRef?: RefObject<HTMLElement | null>;
    onDismiss: () => void;
};

function useDismiss({
    isActive,
    containerRef,
    triggerRef,
    onDismiss
}: UseDismissOptions): void {
    useEffect(() => {
        if (!isActive) return;

        function handleClickOutside(event: MouseEvent) {
            const target = event.target as Node;

            if (containerRef.current?.contains(target)) {
                return;
            }

            if (triggerRef?.current?.contains(target)) {
                return;
            }

            onDismiss();
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                onDismiss();
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isActive, containerRef, triggerRef, onDismiss]);
}

export default useDismiss;
