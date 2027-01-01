import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';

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

    useEffect(() => {
        function handleClickOutside(event: PointerEvent) {
            if (
                event.target instanceof Node &&
                !menuRef.current?.contains(event.target)
            ) {
                onClose();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                event.stopPropagation();

                onClose();
            }
        }

        document.addEventListener('pointerdown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown, true);
        window.addEventListener('resize', onClose);

        return () => {
            document.removeEventListener('pointerdown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown, true);
            window.removeEventListener('resize', onClose);
        };
    }, [onClose]);

    return (
        <div
            ref={menuRef}
            className={styles.menu}
            style={{
                '--menu-x': `${x}px`,
                '--menu-y': `${y}px`
            } as CSSProperties}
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
        </div>
    );
}

export default SlideContextMenu;