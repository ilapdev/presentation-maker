import { useAppDispatch } from '../../../store/hooks';
import { setToast } from '../../../store/slices/uiSlice';

import { validatePresentation } from '../../../functions/validatePresentation';

import type { Presentation } from '../../../types/presentation';

export function useExportJson() {
    const dispatch = useAppDispatch();

    function exportToJson(presentation: Presentation) {
        const validationResult = validatePresentation(presentation);

        if (!validationResult.ok) {
            dispatch(
                setToast({
                    message: validationResult.errors.join('\n'),
                    type: 'error'
                })
            );

            return;
        }

        try {
            const jsonText = JSON.stringify(
                validationResult.data,
                null,
                2
            );

            const fileBlob = new Blob([jsonText], {
                type: 'application/json'
            });

            const downloadUrl = URL.createObjectURL(fileBlob);
            const downloadLink = document.createElement('a');

            downloadLink.href = downloadUrl;
            downloadLink.download = `${presentation.name}.json`;

            document.body.appendChild(downloadLink);

            downloadLink.click();
            downloadLink.remove();

            URL.revokeObjectURL(downloadUrl);
        } catch {
            dispatch(
                setToast({
                    message: 'Failed to export presentation',
                    type: 'error'
                })
            );
        }
    }

    return {
        exportToJson
    };
}