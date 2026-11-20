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
import { useEffect, useRef } from 'react';
import type { Presentation } from '../../types/presentation';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    toggleSelectObject,
    clearSelection,
    removeObject
} from '../../store/slices/presentationSlice';
import {
    getActiveSlide,
    getSelectedObjectIds
} from '../../store/slices/selectors';

type WorkspaceProps = {
    presentation: Presentation
    activeSlideIndex: number
    backgroundColorChange: (color: string) => void
    backgroundImageChange: (event: React.ChangeEvent<HTMLInputElement>) => void
    setGradientColor: (index: 0 | 1, color: string) => void
    gradientColors: string[]
    setGradientAngle: (angle: number) => void 
    onAddImage: () => void
    onSave: () => void
    onPreview: () => void
    onClearBackground: () => void
    handleExportPdf: () => void
    backgroundGradientChange: () => void
    addTextToCurrentSlide: () => void
    canUndo: boolean
    canRedo: boolean
    onUndo: () => void
    onRedo: () => void
    slideTemplates: SlideTemplate[];
    onAddSlideFromTemplate: (template: SlideTemplate) => void;
    isTemplatePanelOpen: boolean;
    onCloseTemplatePanel: () => void;
}

function Workspace({
    presentation,
    activeSlideIndex,
    backgroundImageChange,
    backgroundColorChange,
    setGradientColor,
    gradientColors,
    setGradientAngle,
    onAddImage,
    onSave,
    onPreview,
    onClearBackground,
    handleExportPdf,
    backgroundGradientChange,
    addTextToCurrentSlide,
    canUndo, canRedo,
    onUndo, onRedo,
    onAddSlideFromTemplate,
    onCloseTemplatePanel,
    isTemplatePanelOpen
}: WorkspaceProps) {
    const dispatch = useAppDispatch();

    const selectedObjectId = useAppSelector(getSelectedObjectIds);
    const slideCurrent = useAppSelector(getActiveSlide);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const { handleDragMouseDown, shouldIgnoreClick } = useObjectDrag(
        presentation,
        activeSlideIndex,
        selectedObjectId,
        containerRef,
        (ids) => {
            dispatch(clearSelection());
            ids.forEach(id => dispatch(toggleSelectObject(id)));
        }
    );

    const { handleResizeMouseDown } = useObjectResize(
        slideCurrent!,
        activeSlideIndex,
        selectedObjectId,
        containerRef,
    );

    useEffect(() => {
        dispatch(clearSelection());
    }, [activeSlideIndex, dispatch]);

    const handleObjectClick = (objectId: string, shiftKey: boolean) => {
        if (!shiftKey) {
            dispatch(clearSelection());
        }

        dispatch(toggleSelectObject(objectId));
    };

    const handleEmptyFonClick = () => {
        dispatch(clearSelection());
    };

    const removeSelectedObjects = () => {
        if (selectedObjectId.length === 0) return;

        selectedObjectId.forEach(id => {
            dispatch(removeObject(id));
        });

        dispatch(clearSelection());
    };
        
    useDeleteSelection({
        selectedObjectId,
        activeSlideIndex,
        onDelete: removeSelectedObjects
    });

    const handleTextChange = useTextChange();

    const handleSelectTemplate = (template: SlideTemplate) => {
        onAddSlideFromTemplate(template);
        onCloseTemplatePanel();
    };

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
                    onAddImage={onAddImage}
                    addTextToCurrentSlide={addTextToCurrentSlide}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    onUndo={onUndo}
                    onRedo={onRedo}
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
                    backgroundColorChange={backgroundColorChange}
                    backgroundImageChange={backgroundImageChange}  
                    slide={slideCurrent}
                    setGradientColor={setGradientColor}
                    gradientColors={gradientColors}
                    selectedObjectIds={selectedObjectId}
                    setGradientAngle={setGradientAngle}
                    backgroundGradientChange={backgroundGradientChange}
                    onSave={onSave}
                    onPreview={onPreview}
                    onClearBackground={onClearBackground}         
                />
            </div>
        </div>
    );
}

export default Workspace;
