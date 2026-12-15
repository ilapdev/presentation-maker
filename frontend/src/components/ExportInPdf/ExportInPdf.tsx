import type { Presentation } from "../../types/presentation";
import SlidePreview from "../SlidePreview/SlidePreview";

type ExportInPdfProps = {
    currentPresentation: Presentation;
};

function ExportInPdf({currentPresentation}: ExportInPdfProps) {
    return(
        <div 
            id="pdf-export-hidden" 
            style={{ 
                position: 'fixed',
                left: '-10000px',
                top: '0',
                pointerEvents: 'none'
            }}
        >
            {currentPresentation.slides.map((slide) => (
                <div 
                    key={slide.id} 
                    style={{ width: '960px', height: '540px', position: 'relative' }}
                >
                    <SlidePreview 
                        size="large-export"
                        slide={slide} 
                    />
                </div>
            ))}
        </div>
    )
}

export default ExportInPdf;