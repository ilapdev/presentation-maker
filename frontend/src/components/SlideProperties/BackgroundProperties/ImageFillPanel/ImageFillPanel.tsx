import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

import Button from '../../../Button/Button';
import { uploadSlideImage } from '../../../../services/storage';
import { useAppDispatch } from '../../../../store/hooks';
import { setSlideBackgroundImage } from '../../../../store/slices/presentationSlice';
import { setToast } from '../../../../store/slices/uiSlice';

import styles from './ImageFillPanel.module.css';

type ImageFillPanelProps = {
    isOpen: boolean;
    isText: boolean;
    imageUrl?: string;
    onTextImageChange: (url: string) => void;
    onClose: () => void;
};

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

    async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';

        if (!file || busy) {
            return;
        }

        setBusy(true);

        try {
            const url = await uploadSlideImage(file);

            if (isText) {
                onTextImageChange(url);
            } else {
                dispatch(setSlideBackgroundImage(url));
            }

        } catch {
            dispatch(setToast({
                id: Date.now(),
                message: 'Image upload failed',
                type: 'error'
            }));
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            {isOpen && (
                <div className={styles.panel}>
                    <div className={styles.panelHeader}>
                        <span>Image fill</span>

                        <Button
                            title="Close image fill"
                            onClick={onClose}
                        />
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
                            <span>
                                {busy ? 'Uploading…' : 'Choose image'}
                            </span>
                        )}
                    </Button>
                </div>
            )}

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                hidden
            />
        </>
    );
}

export default ImageFillPanel;
