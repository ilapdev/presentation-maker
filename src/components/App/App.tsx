import styles from '../App/App.module.css';
import { 
    useState,
    useEffect,
    useRef,
    useCallback 
} from 'react';
import { usePdfExport } from '../../hooks/usePdfExport.js';
import { useHistoryUI } from '../../hooks/useHistoryUI.js';
import { 
    setPreviewMode,
    getPreviewMode,
    getState,
    setInitialState,
    addEditorChangeHandler
} from '../../editor.js';
import '../../assets/fonts/fonts.css';
import { dispatch } from '../../editor'; 
import type { Presentation } from '../../types/presentation.js';
import type { Slide } from '../../types/slide.js';
import Workspace from '../Workspace/Workspace.js';
import SlidePreview from '../SlidePreview/SlidePreview.js';
import SlideList from '../SlideList/SlideList.js';
import PreviewOverlay from '../PreviewOverlay/PreviewOverlay.js';
import { savePresentation, updatePresentationName } from '../../functions/presentation.js';
import { addSlide } from '../../functions/slide.js';
import { addSlideFromTemplate } from '../../functions/slide.js';
import { createSlideFromTemplate } from '../../functions/slide.js';
import { addImageObject, addTextObject } from '../../functions/objects.js';
import { 
    clearSlideBackground,
    setSlideBackgroundColor,
    setSlideBackgroundGradient,
    setSlideBackgroundImage
} from '../../functions/background.js';
import { slideTemplates, type SlideTemplate } from '../../data/slideTemplates.js';
import ExportInPdf from '../ExportInPdf/ExportInPdf.js';

type AppProps = {
    presentation: Presentation;
};

function App({ presentation }: AppProps) {
    useState(() => {
        if (!getState()) {
            setInitialState(presentation);
        }
    });

    const [editorState, setEditorState] = useState({
        presentation: getState() ?? presentation, isPreviewMode: getPreviewMode()
    });

    const {
        canUndo,
        canRedo,
        onUndo,
        onRedo
    } = useHistoryUI();

    useEffect(() => {
        const handleEditorChange = () => {
            setEditorState((prev) => ({
                presentation: getState() ?? prev.presentation,
                isPreviewMode: getPreviewMode()
            }));
        };

        return addEditorChangeHandler(handleEditorChange);
    }, []);
    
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
    
    
    const [currentSlideIndex, setCurrentIndex] = useState(0);
    
    const [gradientColors, setGradientColors] = useState<string[]>
        (['#000000', '#FFFFFF']);
    const [gradientAngle, setGradientAngle] = useState<number>(40);

    const currentPresentation = editorState.presentation;
    const imageInputRef = useRef<HTMLInputElement | null>(null);

    const { exportToPdf, isExporting } = usePdfExport();

    const handleExportPdf = () => {
        exportToPdf(currentPresentation);
    };

    const togglePreviewMode = () => {
        setPreviewMode(!getPreviewMode());
    };

    const updateNamePresentation = (value: string) => {
        const updated = updatePresentationName(currentPresentation, value);
        dispatch(() => updated);
    };
    
    const addSlideInPresentation = () => {
        const updated = addSlide(currentPresentation);
        dispatch(() => updated);
    };
    const activeSlideIndex = Math.min(
        currentSlideIndex,
        Math.max(0, currentPresentation.slides.length - 1)
    );

    const addSlideFromTemplateHandler = (template: SlideTemplate) => {
        const updated = addSlideFromTemplate(currentPresentation, template);

        dispatch(() => updated);
        setCurrentIndex(updated.slides.length - 1);
    };

    function updateCurrentSlideBackground(updateBackground: (slide: Slide) => Slide) {
        const newPresentation = {
            ...currentPresentation,
            slides: currentPresentation.slides.map((slide, index) => {
                if (index === activeSlideIndex) {
                    return updateBackground(slide);
                }
                return slide;
            })
        };
        dispatch(() => newPresentation);
    }
    
    function handleClearBackground() {
        updateCurrentSlideBackground((slide) => clearSlideBackground(slide));
    }

    function handleBackgroundColorChange(color: string) {
        updateCurrentSlideBackground((slide) => setSlideBackgroundColor(slide, color));
    }

    function handleBackgroundGradientChange(colors: string[], angle: number) {
        updateCurrentSlideBackground((slide) =>
            setSlideBackgroundGradient(slide, colors, angle)
        );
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
        updateCurrentSlideBackground((slide) => setSlideBackgroundImage(slide, imageUrl));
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

                const slide = currentPresentation.slides[activeSlideIndex];
                if (slide) {
                    const updatedSlide = addImageObject(
                        slide,
                        baseUrl,
                        200,
                        150,
                        300,
                        200
                    );

                    const newPresentation = {
                        ...currentPresentation,
                        slides: currentPresentation.slides.map((item, index) =>
                            index === activeSlideIndex ? updatedSlide : item
                        )
                    };
                    
                    dispatch(() => newPresentation)
                }
            };
            reader.readAsDataURL(file);
        }
    }, [currentPresentation, activeSlideIndex]);

    function addTextToCurrentSlide() {
        const slide = currentPresentation.slides[activeSlideIndex];
        if (!slide) return;
        const updatedSlide = addTextObject(
            slide,
            'Введите текст',
            100,            
            100,                
            300,                
            100,                 
            'Inter',             
            32,                 
            '#000000',
            400,
            'center'
        );

        const updatedPresentation = {
            ...currentPresentation,
            slides: currentPresentation.slides.map((item, index) =>
                index === activeSlideIndex ? updatedSlide : item
            )
        };

        dispatch(() => updatedPresentation);
    }

    const savePresentationInProject = () => {
        console.log(savePresentation(currentPresentation));
        alert("Save Presentation");
    };

    const [isTemplatePanelOpen, setIsTemplatePanelOpen] = useState(false);

    const openTemplatePanel = () => {
        setIsTemplatePanelOpen(true);
    };

    useEffect(() => {
        const handleWheel = (event: WheelEvent) => {
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (!event.ctrlKey && !event.metaKey) return;

            if (
                event.key === '+' ||
                event.key === '-' ||
                event.key === '=' ||
                event.key === '0'
            ) {
                event.preventDefault();
            }
        };

        document.addEventListener('wheel', handleWheel, {
            passive: false
        });

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('wheel', handleWheel);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    if (getPreviewMode()) {
        return (
            <PreviewOverlay
                onChangeSlide={setCurrentIndex}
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
                        onClick={setCurrentIndex}
                        presentation={currentPresentation}
                        onNameChange={updateNamePresentation}
                        activeSlideIndex={activeSlideIndex}
                        onPresentationChange={(newPresentation) => {
                            dispatch(() => newPresentation);
                        }}
                        onActiveSlideChange={setCurrentIndex}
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
                        onPresentationChange={((newPresentation) => {
                            dispatch(() => newPresentation)
                        })} 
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
