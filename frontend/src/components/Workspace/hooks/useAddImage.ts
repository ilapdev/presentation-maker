import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import { useStore } from 'react-redux';

import type { RootState } from '../../../store';
import { useAppDispatch } from '../../../store/hooks';
import {
    getPresentation,
    getActiveSlideId
} from '../../../store/slices/selectors';
import {
    addImageObject,
    replaceImageObject
} from '../../../store/slices/presentationSlice';
import { setToast } from '../../../store/slices/uiSlice';
import { uploadSlideImage } from '../../../services/storage';

type ImageTarget = {
    presentationId: string;
    slideId: string;
    objectId?: string;
};

export function useAddImage() {
    const store = useStore<RootState>();
    const dispatch = useAppDispatch();

    const imageInputRef = useRef<HTMLInputElement>(null);
    const imageTargetRef = useRef<ImageTarget | null>(null);
    const uploadingRef = useRef(false);

    function openImagePicker(objectId?: string) {
        if (uploadingRef.current) return;

        const state = store.getState();
        const presentation = getPresentation(state);
        const slideId = getActiveSlideId(state);
        const input = imageInputRef.current;

        if (!presentation || !slideId || !input) return;

        if (objectId) {
            const slide = presentation.slides.find(
                slide => slide.id === slideId
            );

            const imageObject = slide?.objects.find(
                object => object.id === objectId
            );

            if (!imageObject || imageObject.type !== 'image') return;
        }

        imageTargetRef.current = {
            presentationId: presentation.id,
            slideId,
            objectId
        };

        input.value = '';
        input.click();
    }

    function openFile() {
        openImagePicker();
    }

    function openImageReplacement(objectId: string) {
        openImagePicker(objectId);
    }

    async function handleImageChange(
        event: ChangeEvent<HTMLInputElement>
    ) {
        const input = event.currentTarget;
        const file = input.files?.[0];
        const target = imageTargetRef.current;

        imageTargetRef.current = null;
        input.value = '';

        if (!file || !target || uploadingRef.current) return;

        uploadingRef.current = true;

        try {
            const image = new Image();
            const previewUrl = URL.createObjectURL(file);

            try {
                image.src = previewUrl;
                await image.decode();
            } finally {
                URL.revokeObjectURL(previewUrl);
            }

            const imageUrl = await uploadSlideImage(file);

            const currentState = store.getState();
            const currentPresentation = getPresentation(currentState);
            const currentSlideId = getActiveSlideId(currentState);

            if (
                currentPresentation?.id !== target.presentationId ||
                currentSlideId !== target.slideId
            ) {
                dispatch(setToast({
                    message: 'Slide changed. Image not inserted.',
                    type: 'info'
                }));

                return;
            }

            if (target.objectId) {
                const slide = currentPresentation.slides.find(
                    slide => slide.id === target.slideId
                );

                const imageObject = slide?.objects.find(
                    object => object.id === target.objectId
                );

                if (!imageObject || imageObject.type !== 'image') {
                    dispatch(setToast({
                        message: 'Image object no longer exists.',
                        type: 'info'
                    }));

                    return;
                }

                dispatch(replaceImageObject({
                    presentationId: target.presentationId,
                    slideId: target.slideId,
                    objectId: target.objectId,
                    imageUrl
                }));
            } else {
                const scale = Math.min(
                    480 / image.naturalWidth,
                    320 / image.naturalHeight,
                    1
                );

                const width = Math.max(
                    30,
                    image.naturalWidth * scale
                );

                const height = Math.max(
                    30,
                    image.naturalHeight * scale
                );

                dispatch(addImageObject({
                    imageUrl,
                    x: (960 - width) / 2,
                    y: (540 - height) / 2,
                    width,
                    height
                }));
            }
        } catch {
            dispatch(setToast({
                message: 'Failed to upload image',
                type: 'error'
            }));
        } finally {
            uploadingRef.current = false;
        }
    }

    return {
        imageInputRef,
        openFile,
        openImageReplacement,
        handleImageChange
    };
}