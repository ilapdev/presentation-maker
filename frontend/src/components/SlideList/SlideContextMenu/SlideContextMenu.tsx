import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Button from '../../Button/Button';
import styles from './SlideContextMenu.module.css';

type SlideContextMenuProps = {
    x: number;
    y: number;
    canDelete: boolean;
    onDuplicate: () => void;
    onDelete: () => void;
    onClose: () => void;
};

function SlideContextMenu({
    x,
    y,
    canDelete,
    onDuplicate,
    onDelete,
    onClose
}: SlideContextMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const menu = menuRef.current;

        if (!menu) return;

        const margin = 8;
        const left = Math.max(
            margin,
            Math.min(x, window.innerWidth - menu.offsetWidth - margin)
        );
        const top = Math.max(
            margin,
            Math.min(y, window.innerHeight - menu.offsetHeight - margin)
        );

        menu.style.left = `${left}px`;
        menu.style.top = `${top}px`;
    }, [x, y]);

    useEffect(() => {
        function handlePointerDown(event: PointerEvent) {
            if (!menuRef.current?.contains(event.target as Node)) {
                onClose();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                event.stopPropagation();
                onClose();
            }
        }

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown, true);
        window.addEventListener('resize', onClose);

        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown, true);
            window.removeEventListener('resize', onClose);
        };
    }, [onClose]);

    return createPortal(
        <div
            ref={menuRef}
            className={styles.menu}
            style={{ left: x, top: y }}
            onClick={event => event.stopPropagation()}
            onContextMenu={event => event.preventDefault()}
        >
            <Button
                className={styles.item}
                text="Duplicate slide"
                onClick={onDuplicate}
            />

            <div className={styles.divider} />

            <Button
                className={styles.item}
                text="Delete slide"
                disabled={!canDelete}
                onClick={onDelete}
            />
        </div>,
        document.body
    );
}

export default SlideContextMenu;