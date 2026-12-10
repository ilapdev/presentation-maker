import styles from './Workspace.module.css';
import SlidePreview from '../SlidePreview/SlidePreview';
import SlideProperties from '../SlideProperties/SlideProperties';
import ToolbarModal from '../ToolbarModal/ToolbarModal';
import { useObjectResize } from '../../hooks/useObjectResize';
import { useObjectDrag } from '../../hooks/useObjectDrag';
import TemplatePanel from '../TemplatePanel/TemplatePanel';
import { slideTemplates, type SlideTemplate } from '../../data/slideTemplates';
import CanvasViewport from '../CanvasViewport/CanvasViewport';
import { useTextChange } from '../../hooks/useTextChange';
import { useDeleteSelection } from '../../hooks/useDeleteSelection';
import { useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';

import {
    getActiveSlide,
    getSelectedObjectIds,
} from '../../store/slices/selectors';
import { useAddImage } from '../../hooks/useAddImage';
import {
    toggleSelectObject,
    clearSelection,
    addSlideFromTemplate
} from '../../store/slices/presentationSlice';


type WorkspaceProps = {
    handleExportPdf: () => void
    isTemplatePanelOpen: boolean;
    onCloseTemplatePanel: () => void;
    onLogout: () => void;
}

function Workspace({
    handleExportPdf,
    onCloseTemplatePanel,
    isTemplatePanelOpen,
    onLogout
}: WorkspaceProps) {
    const dispatch = useAppDispatch();

    const selectedObjectId = useAppSelector(getSelectedObjectIds);
    const slideCurrent = useAppSelector(getActiveSlide);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const {
        handleDragMouseDown,
        shouldIgnoreClick
    } = useObjectDrag(containerRef);

    const {
        handleResizeMouseDown
    } = useObjectResize(containerRef);

    const handleObjectClick = (objectId: string, shiftKey: boolean) => {
        if (!shiftKey) {
            dispatch(clearSelection());
        }

        dispatch(toggleSelectObject(objectId));
    };

    const handleEmptyFonClick = () => {
        dispatch(clearSelection());
    };

    useDeleteSelection();

    const handleTextChange = useTextChange();

    const handleSelectTemplate = (template: SlideTemplate) => {
        dispatch(addSlideFromTemplate(template));
        onCloseTemplatePanel();
    };

    const {
        imageInputRef,
        openFile,
        handleImageChange
    } = useAddImage();

    if (!slideCurrent) return null;
    return (
        <div  className={styles.container}>
            <div className={styles.containerMain}>
                <CanvasViewport>
                    <SlidePreview
                        ref={containerRef}
                        size="large"
                        slide={slideCurrent}
                        selectedObjectId={selectedObjectId}
                        onObjectClick={(objectId, shiftKey) => {
                        if (shouldIgnoreClick()) return;
                        handleObjectClick(objectId, shiftKey);
                        }}
                        onEmptyFonClick={handleEmptyFonClick}
                        onObjectMouseDown={handleDragMouseDown}
                        onResizeMouseDown={handleResizeMouseDown}
                        onTextChange={handleTextChange}
                    />
                </CanvasViewport>

                <ToolbarModal
                    onSavePdf={handleExportPdf}
                    onAddImage={openFile}
                    onLogout={onLogout}
                />

                {isTemplatePanelOpen && (
                    <TemplatePanel
                        slideTemplates={slideTemplates}
                        onSelect={handleSelectTemplate}
                        onClose={onCloseTemplatePanel}
                    />
                )}
            </div>
            <div className={styles.containerTools}>
                <SlideProperties 
                    slideWidth={containerRef.current?.clientWidth ?? 960}
                    slideHeight={containerRef.current?.clientHeight ?? 540}         
                />
            </div>
            <input
                type="file"
                ref={imageInputRef}
                accept="image/*"
                onChange={handleImageChange}
                hidden
            />
        </div>
    );
}

export default Workspace;
