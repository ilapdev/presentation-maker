import { useRef, useCallback } from 'react';
import { useAppDispatch } from '../store/hooks';
import { addImageObject } from '../store/slices/presentationSlice';

export function useAddImage() {
    const dispatch = useAppDispatch();
    const imageInputRef = useRef<HTMLInputElement>(null);

    const openFile = useCallback(() => {
        imageInputRef.current?.click();
    }, []);

    const handleImageChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file || !file.type.startsWith('image/')) return;

        const reader = new FileReader();

        reader.onload = () => {
            const imageUrl = reader.result as string;

            dispatch(addImageObject({
                imageUrl,
                x: 200,
                y: 150,
                width: 300,
                height: 200
            }));
        };

        reader.readAsDataURL(file);
        event.target.value = '';
    };

    return {
        imageInputRef,
        openFile,
        handleImageChange
    };
}