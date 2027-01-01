import { useEffect, useRef, useState } from 'react';

function usePresentationMenu() {
    const [isOpen, setIsOpen] = useState(false);

    const menuRef = useRef<HTMLDivElement>(null);

    function toggleMenu() {
        setIsOpen(previous => !previous);
    }

    function closeMenu() {
        setIsOpen(false);
    }

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        function handleOutsideClick(event: MouseEvent) {
            if (
                event.target instanceof Node &&
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    return {
        isOpen,
        menuRef,
        toggleMenu,
        closeMenu
    };
}

export default usePresentationMenu;