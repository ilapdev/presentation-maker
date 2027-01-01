import { useEffect, useRef, useState } from 'react';

function useCopyMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    function toggleMenu() {
        setIsOpen(previous => !previous);
    }

    function closeMenu() {
        setIsOpen(false);
    }

    useEffect(() => {
        if (!isOpen) return;

        function handleClickOutside(event: PointerEvent) {
            if (
                event.target instanceof Node &&
                !menuRef.current?.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }

        document.addEventListener(
            'pointerdown',
            handleClickOutside
        );

        return () => {
            document.removeEventListener(
                'pointerdown',
                handleClickOutside
            );
        };
    }, [isOpen]);

    return {
        isOpen,
        menuRef,
        toggleMenu,
        closeMenu
    };
}

export default useCopyMenu;