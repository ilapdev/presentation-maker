import { useRef, useCallback } from 'react';
import { useAppDispatch } from '../../../store/hooks';
import { addImageObject } from '../../../store/slices/presentationSlice';
import { uploadSlideImage } from '../../../services/storage';
import { setToast } from '../../../store/slices/uiSlice';

export function useAddImage() {
    const dispatch = useAppDispatch();
    const imageInputRef = useRef<HTMLInputElement>(null);

    const openFile = useCallback(() => {
        imageInputRef.current?.click();
    }, []);

    const handleImageChange = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        try {
            const imageUrl = await uploadSlideImage(file);

            dispatch(addImageObject({
                imageUrl,
                x: 200,
                y: 150,
                width: 300,
                height: 200
            }));

            dispatch(setToast({
                message: 'Image uploaded',
                type: 'success'
            }));
        } catch {
            dispatch(setToast({
                message: 'Failed to upload image',
                type: 'error'
            }));
        } finally {
            if (imageInputRef.current) {
                imageInputRef.current.value = '';
            }
        }
    };

    return {
        imageInputRef,
        openFile,
        handleImageChange
    };
}