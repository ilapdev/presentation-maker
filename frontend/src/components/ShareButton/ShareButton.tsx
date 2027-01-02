import { useState } from 'react';

import Button from '../Button/Button';
import ShareDialog from './ShareDialog/ShareDialog';
import ShareCopyMenu from './ShareCopyMenu/ShareCopyMenu';
import ShareAccessForm from './ShareAccessForm/ShareAccessForm';
import ShareMembers from './ShareMembers/ShareMembers';
import ShareQrDialog from './ShareQrDialog/ShareQrDialog';

import { getUser } from '../../services/auth';
import useShareAccess from './hooks/useShareAccess';
import ShareGeneralAccess from './ShareGeneralAccess/ShareGeneralAccess';

import styles from './ShareButton.module.css';

type ShareButtonProps = {
    id: string;
    className?: string;
};

function ShareButton({ id, className }: ShareButtonProps) {
    const {
        isOpen,
        access,
        busy,
        error,
        copy,
        link,
        requestAccess,
        open,
        close,
        copyLink
    } = useShareAccess(id);

    const [isQrOpen, setIsQrOpen] = useState(false);

    const user = getUser();
    const isOwner = access?.role === 'owner';
    const copyText = copy === 'done' ? 'Copied' : 'Copy link';

    function handleClose() {
        setIsQrOpen(false);
        close();
    }

    return (
        <>
            <Button
                className={className}
                text="Share"
                disabled={busy}
                onClick={open}
            />

            {isOpen && (
                <ShareDialog
                    title="Share presentation"
                    isActive={!isQrOpen}
                    onClose={handleClose}
                    actions={
                        <ShareCopyMenu
                            disabled={!access || !link}
                            copyText={copyText}
                            onCopy={copyLink}
                            onOpenQr={() => setIsQrOpen(true)}
                        />
                    }
                >
                    {copy === 'manual' && (
                        <div className={styles.manual}>
                            <span>Copy this link:</span>

                            <div className={styles.link}>
                                {link}
                            </div>
                        </div>
                    )}

                    {isOwner && access && (
                        <>
                        <ShareGeneralAccess
                            publicAccess={access.publicAccess}
                            busy={busy}
                            onChange={enabled => {
                                void requestAccess({
                                    publicAccess: enabled
                                });
                            }}
                        />
                        <ShareAccessForm
                            busy={busy}
                            onAddAccess={requestAccess}
                        />
                        </>
                    )}
                        
                    {error && (
                        <div className={styles.error} role="alert">
                            {error}
                        </div>
                    )}

                    {busy && !access && (
                        <p className={styles.loading} role="status">
                            Loading...
                        </p>
                    )}

                    {access && (
                        <ShareMembers
                            access={access}
                            userEmail={user?.email}
                            busy={busy}
                            onChangeAccess={requestAccess}
                        />
                    )}
                </ShareDialog>
            )}

            {isOpen && isQrOpen && (
                <ShareQrDialog
                    link={link}
                    copyText={copyText}
                    isManualCopy={copy === 'manual'}
                    onCopy={copyLink}
                    onClose={() => setIsQrOpen(false)}
                />
            )}
        </>
    );
}

export default ShareButton;