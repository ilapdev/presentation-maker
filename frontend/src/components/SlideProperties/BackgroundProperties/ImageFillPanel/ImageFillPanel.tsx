import { useLayoutEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

import closeIcon from '../../../../assets/images/Close.svg';
import Button from '../../../Button/Button';
import { uploadSlideImage } from '../../../../services/storage';
import { useAppDispatch } from '../../../../store/hooks';
import { setSlideBackgroundImage } from '../../../../store/slices/presentationSlice';
import { setToast } from '../../../../store/slices/uiSlice';

import styles from './ImageFillPanel.module.css';

type ImageFillPanelProps = {
    isOpen: boolean;
    imageUrl?: string;
    onClose: () => void;
} & (
    | { isText: true; onTextImageChange: (url: string) => void }
    | { isText: false; onTextImageChange?: never }
);

function ImageFillPanel({
    isOpen,
    isText,
    imageUrl,
    onTextImageChange,
    onClose
}: ImageFillPanelProps) {
    const dispatch = useAppDispatch();
    const inputRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);

    const uploadId = useRef(0);

    useLayoutEffect(() => {
        setBusy(false);
        return () => {
            uploadId.current++;
        };
    }, [isOpen]);

    async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';

        if (!file || busy) {
            return;
        }

        const id = ++uploadId.current;
        setBusy(true);

        try {
            const url = await uploadSlideImage(file);

            if (id !== uploadId.current) return;
            if (isText) {
                onTextImageChange(url);
            } else {
                dispatch(setSlideBackgroundImage(url));
            }
        } catch {
            if (id !== uploadId.current) return;
            dispatch(
                setToast({
                    message: 'Image upload failed',
                    type: 'error'
                })
            );
        } finally {
            if (id === uploadId.current) setBusy(false);
        }
    }

    return (
        <>
            {isOpen && (
                <div className={styles.panel}>
                    <div className={styles.panelHeader}>
                        <span>Image fill</span>

                        <Button title="Close image fill" onClick={onClose}>
                            <img src={closeIcon} width={18} height={18} alt="Close image fill" />
                        </Button>
                    </div>

                    <Button
                        className={styles.grid}
                        disabled={busy}
                        onClick={() => inputRef.current?.click()}
                        title="Choose image"
                    >
                        {imageUrl ? (
                            <img
                                className={styles.previewImage}
                                src={imageUrl}
                                alt="Selected image"
                            />
                        ) : (
                            <span className={styles.uploadOverlay}>
                                <span className={styles.uploadButton}>
                                    Choose media…
                                </span>
                            </span>
                        )}
                    </Button>
                </div>
            )}

            <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} hidden />
        </>
    );
}

export default ImageFillPanel;
