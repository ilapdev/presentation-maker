import styles from './App.module.css';
import { useState } from 'react';
import { usePdfExport } from '../../hooks/usePdfExport.js';
import '../../assets/fonts/fonts.css';
import Workspace from '../Workspace/Workspace.js';
import SlideList from '../SlideList/SlideList.js';
import PreviewOverlay from '../PreviewOverlay/PreviewOverlay.js';
import ExportInPdf from '../ExportInPdf/ExportInPdf.js';
import { useAppSelector } from '../../store/hooks.js';
import {
    getPresentation,
    getIsPreviewMode
} from '../../store/slices/selectors.js';
import { usePreventBrowserZoom } from '../../hooks/usePreventBrousersZoom.js';
import { useHistoryKeyboard } from '../../hooks/useHistoryKeyboard.js';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../services/auth';
import useAutoSave from '../../hooks/useAutoSave';

function App() {
    usePreventBrowserZoom();
    useHistoryKeyboard();

    const isPreviewMode = useAppSelector(getIsPreviewMode);
    const currentPresentation = useAppSelector(getPresentation);

    const { status, isDirty, triggerSave } =
        useAutoSave(currentPresentation);

    const { exportToPdf } = usePdfExport();

    const [isTemplatePanelOpen, setIsTemplatePanelOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    if (!currentPresentation) return null;

    const handleExportPdf = () => {
        exportToPdf(currentPresentation);
    };

    const openTemplatePanel = () => {
        setIsTemplatePanelOpen(true);
    };

    if (isPreviewMode) {
        return (
            <PreviewOverlay
                handleExportPdf={handleExportPdf}
            />
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.main}>
                <div className={styles.mainLeft}>
                    <SlideList
                        onAddSlideFromTemplate={openTemplatePanel}
                        saveStatus={status}
                        onSave={triggerSave}
                    />
                </div>

                <div className={styles.mainRight}>
                    <Workspace
                        handleExportPdf={handleExportPdf}
                        isTemplatePanelOpen={isTemplatePanelOpen}
                        onCloseTemplatePanel={() => setIsTemplatePanelOpen(false)}
                        onLogout={handleLogout}
                    />
                </div>
            </div>

            <ExportInPdf currentPresentation={currentPresentation} />
        </div>
    );
}

export { App };