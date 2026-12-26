
import { useRef, useState } from 'react';
import Button from '../../Button/Button';
import { uploadSlideImage } from '../../../services/storage';
import { useAppDispatch } from '../../../store/hooks';
import { setSlideBackgroundImage } from '../../../store/slices/presentationSlice';
import { setToast } from '../../../store/slices/uiSlice';
import actions from '../PresentationActions/PresentationActions.module.css';

type ImageFillPanelProps = {
    isOpen: boolean;
    isText: boolean;
    onTextImageChange: (url: string) => void;
    onClose: () => void;
};

function ImageFillPanel({
    isOpen,
    isText,
    onTextImageChange,
    onClose
}: ImageFillPanelProps) {
    const dispatch = useAppDispatch();
    const inputRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);

    async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';

        if (!file || busy) return;

        setBusy(true);

        try {
            const url = await uploadSlideImage(file);

            if (isText) {
                onTextImageChange(url);
            } else {
                dispatch(setSlideBackgroundImage(url));
            }

            onClose();
        } catch {
            dispatch(setToast({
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
                <div className={actions.panel}>
                    <div className={actions.panelHeader}>
                        <span>Image fill</span>

                        <Button
                            text="×"
                            title="Close image fill"
                            onClick={onClose}
                        />
                    </div>

                    <Button
                        className={actions.grid}
                        disabled={busy}
                        text={busy ? 'Uploading…' : 'Choose image'}
                        onClick={() => inputRef.current?.click()}
                    />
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
