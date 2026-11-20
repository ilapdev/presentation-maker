import styles from '../App/App.module.css';
import { 
    useState,
    useEffect,
    useRef,
    useCallback 
} from 'react';
import { usePdfExport } from '../../hooks/usePdfExport.js';
import { useHistoryUI } from '../../hooks/useHistoryUI.js';
import '../../assets/fonts/fonts.css';
import type { Presentation } from '../../types/presentation.js';
import Workspace from '../Workspace/Workspace.js';
import SlideList from '../SlideList/SlideList.js';
import PreviewOverlay from '../PreviewOverlay/PreviewOverlay.js';
import { slideTemplates, type SlideTemplate } from '../../data/slideTemplates.js';
import ExportInPdf from '../ExportInPdf/ExportInPdf.js';
import { savePresentation } from '../../functions/presentation.js';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import {
    getPresentation,
    getActiveSlide,
    getIsPreviewMode
} from '../../store/slices/selectors.js';
import {
    setPresentation,
    setActiveSlide,
    setPreviewMode,
    addSlide,
    addSlideFromTemplate,
    addTextObject,
    addImageObject,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground
} from '../../store/slices/presentationSlice.js';
import { usePreventBrowserZoom } from '../../hooks/usePreventBrousersZoom.js';

type AppProps = {
    presentation: Presentation;
};

function App({ presentation }: AppProps) {
    usePreventBrowserZoom();
    const dispatch = useAppDispatch();
    const reduxPresentation = useAppSelector(getPresentation);
    const isPreviewMode = useAppSelector(getIsPreviewMode);
    const {
        canUndo,
        canRedo,
        onUndo,
        onRedo
    } = useHistoryUI();

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (!(event.ctrlKey || event.metaKey) || event.repeat) {
                return;
            }
            if (event.code === 'KeyZ') {
                event.preventDefault();
                if (event.shiftKey) {
                    onRedo();
                } else {
                    onUndo();
                }
            }
            if (event.code === 'KeyY') {
                event.preventDefault();
                onRedo();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onUndo, onRedo]);
    
    const [gradientColors, setGradientColors] = useState<string[]>
        (['#000000', '#FFFFFF']);
    const [gradientAngle, setGradientAngle] = useState<number>(40);

    const currentPresentation = reduxPresentation ?? presentation;
    const imageInputRef = useRef<HTMLInputElement | null>(null);

    const { exportToPdf, isExporting } = usePdfExport();

    const handleExportPdf = () => {
        exportToPdf(currentPresentation);
    };

    const togglePreviewMode = () => {
        dispatch(setPreviewMode(!isPreviewMode));
    };

    const addSlideInPresentation = () => {
        dispatch(addSlide(undefined));
    };

    const activeSlide = useAppSelector(getActiveSlide);
    const activeSlideId = activeSlide?.id ?? null;

    const activeSlideIndex = currentPresentation.slides.findIndex(
        slide => slide.id === activeSlideId
    );
    
    const handleSlideChange = (index: number) => {
        const slide = currentPresentation.slides[index];
        if (slide) {
            dispatch(setActiveSlide(slide.id));
        }
    };

    const addSlideFromTemplateHandler = (template: SlideTemplate) => {
        dispatch(addSlideFromTemplate(template));
    };

    function handleClearBackground() {
        dispatch(clearSlideBackground());
    }

    function handleBackgroundColorChange(color: string) {
       dispatch(setSlideBackgroundColor(color));
    }

    function handleBackgroundGradientChange(colors: string[], angle: number) {
        dispatch(setSlideBackgroundGradient({ colors, angle }));
    }

    function setGradientColor(index: 0 | 1, color: string) {
        setGradientColors((prev) => {
            const next = [...prev];
            next[index] = color;
            handleBackgroundGradientChange(next, gradientAngle);
            return next;
        });
    }     

    function handleBackgroundImageChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file) return;
        const imageUrl = URL.createObjectURL(file);
        dispatch(setSlideBackgroundImage(imageUrl));
    }

    function handleGradientAngleChange(newAngle: number) {
        setGradientAngle(newAngle);
        handleBackgroundGradientChange(gradientColors, newAngle);
    }

    const openFile = useCallback(() =>{
        imageInputRef.current?.click();
    }, [])
        
    const handleImageChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const baseUrl = event.target?.result as string;
                if(!baseUrl) return;
                dispatch(addImageObject({
                    imageUrl: baseUrl,
                    x: 200,
                    y: 150,
                    width: 300,
                    height: 200
                }));
            };
            reader.readAsDataURL(file);
        }
    }, [dispatch]);

    function addTextToCurrentSlide() {
        dispatch(addTextObject({
            content: 'Введите текст',
            x: 100,
            y: 100,
            width: 300,
            height: 100,
            fontFamily: 'Inter',
            fontSize: 32,
            fontColor: '#000000',
            fontWeight: 400,
            textAlign: 'center'
        }));
    }

    const savePresentationInProject = () => {
        console.log(savePresentation(currentPresentation));
        alert("Save Presentation");
    };

    const [isTemplatePanelOpen, setIsTemplatePanelOpen] = useState(false);

    const openTemplatePanel = () => {
        setIsTemplatePanelOpen(true);
    };

    if (isPreviewMode) {
        return (
            <PreviewOverlay
                onChangeSlide={handleSlideChange}
                activeSlideIndex={activeSlideIndex}
                presentation={currentPresentation}
                onClose={togglePreviewMode}
                handleExportPdf={handleExportPdf} 
            />
        );
    }
            
    return (
        <div className={styles.container}>
            <div className={styles.main}>
                <div className={styles.mainLeft}>
                    <SlideList
                        onAddSlide={addSlideInPresentation}
                        onAddSlideFromTemplate={openTemplatePanel}
                        onClick={handleSlideChange}
                        presentation={currentPresentation}
                        activeSlideIndex={activeSlideIndex}
                        onActiveSlideChange={handleSlideChange}
                    />
                </div>
                <div className={styles.mainRight}>
                    <Workspace  
                        onAddImage={openFile}
                        slideTemplates={slideTemplates}
                        backgroundColorChange={handleBackgroundColorChange}
                        backgroundImageChange={handleBackgroundImageChange}
                        activeSlideIndex={activeSlideIndex}
                        presentation={currentPresentation}
                        setGradientColor={setGradientColor} 
                        gradientColors={gradientColors}     
                        setGradientAngle={handleGradientAngleChange} 
                        onAddSlideFromTemplate={addSlideFromTemplateHandler}
                        onSave={savePresentationInProject}
                        onPreview={togglePreviewMode}
                        onClearBackground={handleClearBackground}
                        handleExportPdf={handleExportPdf} 
                        backgroundGradientChange={() =>
                            handleBackgroundGradientChange(gradientColors, gradientAngle)
                        }
                        addTextToCurrentSlide={addTextToCurrentSlide}
                        canUndo={canUndo}
                        canRedo={canRedo}
                        onUndo={onUndo}
                        onRedo={onRedo}         
                        isTemplatePanelOpen={isTemplatePanelOpen}
                        onCloseTemplatePanel={() => setIsTemplatePanelOpen(false)} 
                    />
                </div>
            </div>
            <input 
                type='file'
                ref={imageInputRef}
                accept='image/*' onChange={handleImageChange}
                hidden
            />
            <ExportInPdf currentPresentation={currentPresentation} />
        </div> 
    );
}

export { App };
