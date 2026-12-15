import { useCallback, useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import type { Presentation } from '../types/presentation';
import { useAppDispatch } from '../store/hooks';
import { setToast } from '../store/slices/uiSlice';

export function usePdfExport() {
    const dispatch = useAppDispatch();
    const [isExporting, setIsExporting] = useState(false);
    const exportingRef = useRef(false);

    const exportToPdf = useCallback(async (
        presentation: Presentation
    ) => {
        if (exportingRef.current) return;

        if (!presentation.slides || presentation.slides.length === 0) {
            dispatch(setToast({
                message: 'Presentation is empty',
                type: 'error'
            }));
            return;
        }

        exportingRef.current = true;
        setIsExporting(true);

        try {
            const pdfWidth = 297;
            const pdfHeight = 167;

            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: [pdfWidth, pdfHeight]
            });

            const exportContainer =
                document.getElementById('pdf-export-hidden');

            if (!exportContainer) {
                throw new Error('Export container not found');
            }

            for (let i = 0; i < presentation.slides.length; i++) {
                const slide = exportContainer.children[i];

                if (!(slide instanceof HTMLElement)) {
                    throw new Error(`Slide ${i + 1} not found`);
                }

                const canvas = await html2canvas(slide, {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#FFFFFF'
                });

                const imageData = canvas.toDataURL('image/jpeg');

                if (i > 0) {
                    pdf.addPage(
                        [pdfWidth, pdfHeight],
                        'landscape'
                    );
                }

                pdf.addImage(
                    imageData,
                    'JPEG',
                    0,
                    0,
                    pdfWidth,
                    pdfHeight
                );
            }

            const fileName =
                presentation.name.trim() || 'presentation';

            pdf.save(`${fileName}.pdf`);

            dispatch(setToast({
                message: 'Presentation exported',
                type: 'success'
            }));
        } catch (error) {
            console.error('PDF export error', error);

            dispatch(setToast({
                message: 'Failed to export presentation',
                type: 'error'
            }));
        } finally {
            exportingRef.current = false;
            setIsExporting(false);
        }
    }, [dispatch]);

    return {
        exportToPdf,
        isExporting
    };
}