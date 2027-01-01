import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Workspace from '../Workspace/Workspace';
import SlideList from '../SlideList/SlideList';
import PreviewOverlay from '../PreviewOverlay/PreviewOverlay';
import ExportInPdf from '../ExportInPdf/ExportInPdf';
import SyncStatus from '../SyncStatus/SyncStatus';

import { useAppSelector } from '../../store/hooks';
import {
    getPresentation,
    getIsPreviewMode
} from '../../store/slices/selectors';

import { usePdfExport } from '../../hooks/usePdfExport.js';
import { usePreventBrowserZoom } from './hooks/usePreventBrowserZoom';
import { useHistoryKeyboard } from './hooks/useHistoryKeyboard';
import useAutoSave from './hooks/useAutoSave';

import { logout } from '../../services/auth';

import styles from './App.module.css';
import '../../assets/fonts/fonts.css';

function App() {
    usePreventBrowserZoom();
    useHistoryKeyboard();

    const navigate = useNavigate();

    const isPreviewMode = useAppSelector(getIsPreviewMode);
    const currentPresentation = useAppSelector(getPresentation);

    const [isTemplatePanelOpen, setIsTemplatePanelOpen] = useState(false);

    const {
        sync: syncState,
        resolveConflict
    } = useAutoSave(currentPresentation);

    const { exportToPdf } = usePdfExport();

    function handleLogout() {
        logout();
        navigate('/login', { replace: true });
    }

    function openTemplatePanel() {
        setIsTemplatePanelOpen(true);
    }

    function closeTemplatePanel() {
        setIsTemplatePanelOpen(false);
    }

    if (!currentPresentation) {
        return null;
    }

    const handleExportPdf = () => {
        exportToPdf(currentPresentation);
    };

    if (isPreviewMode) {
        return (
            <PreviewOverlay handleExportPdf={handleExportPdf} />
        );
    }

    return (
        <div className={styles.container}>
            {syncState.connection !== 'online' && (
                <SyncStatus
                    connection={syncState.connection}
                    onResolveConflict={resolveConflict}
                />
            )}

            <div className={styles.main}>
                <div className={styles.mainLeft}>
                    <SlideList
                        onAddSlideFromTemplate={openTemplatePanel}
                    />
                </div>

                <div className={styles.mainRight}>
                    <Workspace
                        isTemplatePanelOpen={isTemplatePanelOpen}
                        onCloseTemplatePanel={closeTemplatePanel}
                    />
                </div>
            </div>

            <ExportInPdf currentPresentation={currentPresentation} />
        </div>
    );
}

export { App }