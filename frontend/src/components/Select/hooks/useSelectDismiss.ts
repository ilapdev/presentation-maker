import { useEffect } from 'react';
import type { RefObject } from 'react';

type UseSelectDismissOptions = {
    isActive: boolean;
    containerRef: RefObject<HTMLElement | null>;
    onDismiss: () => void;
};

function useSelectDismiss({
    isActive,
    containerRef,
    onDismiss
}: UseSelectDismissOptions): void {
    useEffect(() => {
        if (!isActive) return;

        function handleClickOutside(event: MouseEvent) {
            if (
                event.target instanceof Node &&
                containerRef.current &&
                !containerRef.current.contains(event.target)
            ) {
                onDismiss();
            }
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
    }, [isActive, containerRef, onDismiss]);
}

export default useSelectDismiss;
