import { useAppDispatch } from '../../../store/hooks';
import { setToast } from '../../../store/slices/uiSlice';
import { validatePresentation } from '../../../functions/validatePresentation';
import type { Presentation } from '../../../types/presentation';

function useExportJson() {
    const dispatch = useAppDispatch();

    const exportToJson = (presentation: Presentation) => {
        const validation = validatePresentation(presentation);

        if (!validation.ok) {
            dispatch(setToast({
                message: validation.errors.join('\n'),
                type: 'error'
            }));

            return;
        }

        try {
            const json = JSON.stringify(validation.data, null, 2);

            const blob = new Blob([json], {
                type: 'application/json'
            });

            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');

            link.href = url;
            link.download = `${presentation.name}.json`;

            document.body.appendChild(link);

            link.click();
            link.remove();

            URL.revokeObjectURL(url);

            dispatch(setToast({
                message: 'Presentation exported',
                type: 'success'
            }));
        } catch {
            dispatch(setToast({
                message: 'Failed to export presentation',
                type: 'error'
            }));
        }
    };

    return {
        exportToJson
    };
}

export { useExportJson };