import { QRCodeSVG } from 'qrcode.react';

import Button from '../../Button/Button';
import ShareDialog from '../ShareDialog/ShareDialog';

import linkIcon from '../../../assets/images/Links.svg';
import { QR_CODE_SIZE } from '../../../domain/sharebutton';

import styles from '../ShareButton.module.css';

type ShareQrDialogProps = {
    link: string;
    copyText: string;
    isManualCopy: boolean;
    onCopy: () => void;
    onClose: () => void;
};

function ShareQrDialog({
    link,
    copyText,
    isManualCopy,
    onCopy,
    onClose
}: ShareQrDialogProps) {
    return (
        <ShareDialog
            title="Presentation QR code"
            isQr
            onClose={onClose}
        >
            <div className={styles.qrCode}>
                <QRCodeSVG
                    value={link}
                    size={QR_CODE_SIZE}
                    level="M"
                    marginSize={4}
                />
            </div>

            <p className={styles.qrDescription}>
                Scan to open the presentation.
                Access permissions still apply.
            </p>

            <Button
                className={styles.qrCopy}
                onClick={onCopy}
            >
                <img
                    src={linkIcon}
                    alt=""
                    className={styles.icon}
                />

                <span aria-live="polite">
                    {copyText}
                </span>
            </Button>

            {isManualCopy && (
                <div className={styles.link}>
                    {link}
                </div>
            )}
        </ShareDialog>
    );
}

export default ShareQrDialog;