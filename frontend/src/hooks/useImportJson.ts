import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useAppDispatch } from '../store/hooks';
import { setToast } from '../store/slices/uiSlice';
import { validatePresentation } from '../functions/validatePresentation';
import type { Presentation } from '../types/presentation';

function useImportJson(
    onImport: (presentation: Presentation) => void | Promise<void>
) {
    const dispatch = useAppDispatch();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [importing, setImporting] = useState(false);

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        setImporting(true);

        try {
            const text = await file.text();

            let parsed: unknown;

            try {
                parsed = JSON.parse(text);
            } catch {
                dispatch(setToast({
                    message: 'Invalid JSON file',
                    type: 'error'
                }));

                return;
            }

            const validation = validatePresentation(parsed);

            if (!validation.ok) {
                dispatch(setToast({
                    message: validation.errors.join('\n'),
                    type: 'error'
                }));

                return;
            }

            await onImport(validation.data);

            dispatch(setToast({
                message: 'Presentation imported',
                type: 'success'
            }));
        } catch {
            dispatch(setToast({
                message: 'Failed to import presentation',
                type: 'error'
            }));
        } finally {
            setImporting(false);

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return {
        fileInputRef,
        importing,
        openFilePicker,
        handleFileChange
    };
}

export { useImportJson };