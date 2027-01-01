import Button from '../Button/Button';

import usePresentationMenu from './hooks/usePresentationMenu';
import { useExportJson } from './hooks/useExportJson';

import { useImportJson } from '../../hooks/useImportJson';
import { usePdfExport } from '../../hooks/usePdfExport';

import { useAppDispatch } from '../../store/hooks';
import { setPresentation } from '../../store/slices/presentationSlice';
import { clearHistory } from '../../store/slices/historySlice';

import type { Presentation } from '../../types/presentation';

import dropdownIcon from '../../assets/images/Dropdown.svg';

import styles from './PresentationMenu.module.css';

type PresentationMenuProps = {
    presentation: Presentation;
};

function PresentationMenu({ presentation }: PresentationMenuProps) {
    const dispatch = useAppDispatch();

    const {
        isOpen,
        menuRef,
        toggleMenu,
        closeMenu
    } = usePresentationMenu();

    const { exportToJson } = useExportJson();
    const { exportToPdf } = usePdfExport();

    const {
        fileInputRef,
        importing: isImporting,
        openFilePicker,
        handleFileChange
    } = useImportJson(handleImportedPresentation);

    function handleImportedPresentation(importedPresentation: Presentation) {
        dispatch(
            setPresentation({
                ...importedPresentation,
                id: presentation.id
            })
        );

        dispatch(clearHistory());
    }

    function handleImport() {
        const isConfirmed = window.confirm(
            'Replace the current presentation with an imported file?'
        );

        if (!isConfirmed) {
            return;
        }

        closeMenu();
        openFilePicker();
    }

    function handleExportJson() {
        closeMenu();
        exportToJson(presentation);
    }

    function handleExportPdf() {
        closeMenu();
        exportToPdf(presentation);
    }

    return (
        <div className={styles.container} ref={menuRef}>
            <Button
                className={styles.trigger}
                aria-label="Presentation menu"
                aria-expanded={isOpen}
                onClick={toggleMenu}
            >
                <img src={dropdownIcon} alt="" />
            </Button>

            {isOpen && (
                <div className={styles.menu}>
                    <Button
                        className={styles.menuItem}
                        text={isImporting ? 'Importing…' : 'Import JSON'}
                        disabled={isImporting}
                        onClick={handleImport}
                    />

                    <Button
                        className={styles.menuItem}
                        text="Export JSON"
                        onClick={handleExportJson}
                    />

                    <Button
                        className={styles.menuItem}
                        text="Export PDF"
                        onClick={handleExportPdf}
                    />
                </div>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                hidden
            />
        </div>
    );
}

export default PresentationMenu;