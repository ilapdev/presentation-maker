import { useCallback, useEffect, useRef, useState } from 'react';

export function useProfileModal() {
    const [isOpen, setIsOpen] = useState(false);
    const modalRef = useRef<HTMLDivElement>(null);

    const open = useCallback(() => {
        setIsOpen(true);
    }, []);

    const close = useCallback(() => {
        setIsOpen(false);
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                close();
            }
        }

        function handlePointerDown(event: PointerEvent) {
            const modal = modalRef.current;
            const target = event.target;

            if (
                modal &&
                target instanceof Node &&
                !modal.contains(target)
            ) {
                close();
            }
        }

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('pointerdown', handlePointerDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('pointerdown', handlePointerDown);
        };
    }, [isOpen, close]);

    return {
        modalRef,
        isOpen,
        open,
        close
    };
}