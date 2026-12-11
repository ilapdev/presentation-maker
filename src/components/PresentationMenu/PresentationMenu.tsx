import styles from './PresentationMenu.module.css';
import Button from '../Button/Button';
import usePresentationMenu from '../../hooks/usePresentationMenu';
import { useExportJson } from '../../hooks/useExportJson';
import { useImportJson } from '../../hooks/useImportJson';
import { useAppDispatch } from '../../store/hooks';
import { setPresentation } from '../../store/slices/presentationSlice';
import { clearHistory } from '../../store/slices/historySlice';
import type { Presentation } from '../../types/presentation';
import type { SaveStatus } from '../../hooks/useAutoSave';

type PresentationMenuProps = {
    presentation: Presentation;
    saveStatus: SaveStatus;
    onSave: () => void;
};

const statusMessages: Record<SaveStatus, string> = {
    idle: 'Unsaved changes',
    saving: 'Saving...',
    saved: 'All changes saved',
    error: 'Save failed. Retry'
};

function PresentationMenu({
    presentation,
    saveStatus,
    onSave
}: PresentationMenuProps) {
    const dispatch = useAppDispatch();

    const {
        isOpen,
        menuRef,
        toggleMenu,
        closeMenu
    } = usePresentationMenu();

    const { exportToJson } = useExportJson();

    const {
        fileInputRef,
        importing,
        openFilePicker,
        handleFileChange
    } = useImportJson((importedPresentation) => {
        dispatch(setPresentation({
            ...importedPresentation,
            id: presentation.id
        }));

        dispatch(clearHistory());
    });

    const handleSave = () => {
        onSave();
        closeMenu();
    };

    const handleExport = () => {
        exportToJson(presentation);
        closeMenu();
    };

    const handleImport = () => {
        const confirmed = window.confirm(
            'Replace the current presentation with an imported file?'
        );

        if (!confirmed) return;

        openFilePicker();
        closeMenu();
    };

    return (
        <div
            className={styles.container}
            ref={menuRef}
        >
            <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                hidden
            />

            <Button
                className={`${styles.trigger} ${
                    isOpen ? styles.active : ''
                }`}
                onClick={toggleMenu}
                title="Presentation menu"
            />

            {isOpen && (
                <div className={styles.menu}>
                    <Button
                        className={`${styles.status} ${styles[saveStatus]}`}
                        text={statusMessages[saveStatus]}
                        onClick={handleSave}
                        disabled={saveStatus === 'saving'}
                    />

                    <div className={styles.divider} />

                    <Button
                        className={styles.menuItem}
                        text="Save presentation"
                        onClick={handleSave}
                        disabled={saveStatus === 'saving'}
                    />

                    <div className={styles.divider} />

                    <Button
                        className={styles.menuItem}
                        text={importing ? 'Importing...' : 'Import JSON'}
                        onClick={handleImport}
                        disabled={importing}
                    />

                    <Button
                        className={styles.menuItem}
                        text="Export JSON"
                        onClick={handleExport}
                    />
                </div>
            )}
        </div>
    );
}

export default PresentationMenu;