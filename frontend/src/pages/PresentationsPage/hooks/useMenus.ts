import { useCallback, useEffect, useState } from 'react';

export function useMenus() {
    const [menu, setMenu] = useState<string | null>(null);

    useEffect(() => {
        function closeMenu() {
            setMenu(null);
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                closeMenu();
            }
        }

        document.addEventListener('click', closeMenu);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('click', closeMenu);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const toggleMenu = useCallback((event: React.MouseEvent, id: string) => {
        event.stopPropagation();
        setMenu(previous => previous === id ? null : id);
    }, []);

    const closeMenu = useCallback(() => setMenu(null), []);

    return { menu, toggleMenu, closeMenu };
}
