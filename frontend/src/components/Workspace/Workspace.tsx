import TextPlacement from '../TextPlacement/TextPlacement';
import styles from './Workspace.module.css';
import SlidePreview from '../SlidePreview/SlidePreview';
import SlideProperties from '../SlideProperties/SlideProperties';
import ToolbarModal from '../ToolbarModal/ToolbarModal';
import { useObjectResize } from './hooks/useObjectResize';
import { useObjectDrag } from './hooks/useObjectDrag';
import TemplatePanel from '../TemplatePanel/TemplatePanel';
import { slideTemplates, type SlideTemplate } from '../../data/slideTemplates';
import CanvasViewport from '../CanvasViewport/CanvasViewport';
import { useTextChange } from './hooks/useTextChange';
import { useDeleteSelection } from './hooks/useDeleteSelection';
import { useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    getActiveSlide,
    getSelectedObjectIds,
    getPresentation,
    getActiveTool
} from '../../store/slices/selectors';
import { useAddImage } from './hooks/useAddImage';
import {
    toggleSelectObject,
    clearSelection,
    addSlideFromTemplate
} from '../../store/slices/presentationSlice';
import usePanelResize from '../../hooks/usePanelResize';
import PanelResizer from '../PanelResizer/PanelResizer';
import CommentLayer from '../CommentLayer/CommentLayer';
import { getUser } from '../../services/auth';
import type { CSSProperties } from 'react';

type WorkspaceProps = {
    isTemplatePanelOpen: boolean;
    onCloseTemplatePanel: () => void;
};

function Workspace({
    onCloseTemplatePanel,
    isTemplatePanelOpen,
}: WorkspaceProps) {
    const dispatch = useAppDispatch();

    const selectedObjectId = useAppSelector(getSelectedObjectIds);
    const slideCurrent = useAppSelector(getActiveSlide);
    const presentation = useAppSelector(getPresentation);
    const activeTool = useAppSelector(getActiveTool);

    const containerRef = useRef<HTMLDivElement | null>(null);

    const user = getUser();
    const isCommentMode = activeTool === 'comment';

    const {
        handleDragMouseDown,
        shouldIgnoreClick
    } = useObjectDrag(containerRef);

    const {
        handleResizeMouseDown
    } = useObjectResize(containerRef);

    const handleObjectClick = (objectId: string, shiftKey: boolean) => {
        if (isCommentMode) return;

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
        openImageReplacement,
        handleImageChange
    } = useAddImage();

    const rightPanel = usePanelResize(235, 235, 400, 'right');

    if (!slideCurrent || !presentation) return null;

    return (
        <div className={styles.container}>
            <div className={styles.containerMain}>
                <CanvasViewport>
                    <SlidePreview
                        ref={containerRef}
                        size="large"
                        slide={slideCurrent}
                        selectedObjectId={selectedObjectId}
                        readOnly={isCommentMode}
                        onObjectClick={(objectId, shiftKey) => {
                            if (shouldIgnoreClick()) return;

                            handleObjectClick(objectId, shiftKey);
                        }}
                        onEmptyFonClick={handleEmptyFonClick}
                        onObjectMouseDown={
                            isCommentMode
                                ? undefined
                                : handleDragMouseDown
                        }
                        onResizeMouseDown={
                            isCommentMode
                                ? undefined
                                : handleResizeMouseDown
                        }
                        onTextChange={
                            isCommentMode
                                ? undefined
                                : handleTextChange
                        }
                        onReplaceImage={
                            isCommentMode
                                ? undefined
                                : openImageReplacement
                        }
                        
                    />

                    <CommentLayer
                        key={`${presentation.id}:${slideCurrent.id}`}
                        presentationId={presentation.id}
                        slideId={slideCurrent.id}
                        user={user}
                    />
                    {activeTool === 'text' && (
                        <TextPlacement key={slideCurrent.id} />
                    )}
                </CanvasViewport>

                <ToolbarModal
                    onAddImage={openFile}
                />

                {isTemplatePanelOpen && (
                    <TemplatePanel
                        slideTemplates={slideTemplates}
                        onSelect={handleSelectTemplate}
                        onClose={onCloseTemplatePanel}
                    />
                )}
            </div>

            <div
                className={styles.containerTools}
                style={{
                    '--right-panel-width': `${rightPanel.width}px`
                } as CSSProperties}
            >
                <div className={styles.panelResizer}>
                    <PanelResizer
                        side="right"
                        isResizing={rightPanel.isResizing}
                        onPointerDown={rightPanel.handlePointerDown}
                        onPointerMove={rightPanel.handlePointerMove}
                        onPointerUp={rightPanel.handlePointerUp}
                    />
                </div>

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