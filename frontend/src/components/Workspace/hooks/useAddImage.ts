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
            const image = new Image();
            image.src = URL.createObjectURL(file);

            try {
                await image.decode();
            } finally {
                URL.revokeObjectURL(image.src);
            }

            const scale = Math.min(480 / image.naturalWidth, 320 / image.naturalHeight, 1);
            const width = Math.max(30, image.naturalWidth * scale);
            const height = Math.max(30, image.naturalHeight * scale);
            const imageUrl = await uploadSlideImage(file);

            dispatch(addImageObject({
                imageUrl,
                x: (960 - width) / 2,
                y: (540 - height) / 2,
                width,
                height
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