import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';

import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import Select from '../Select/Select';

import { getUser } from '../../services/auth';
import type { Role } from '../../services/access';
import useShareAccess from './hooks/useShareAccess';

import styles from './ShareButton.module.css';

import linkIcon from '../../assets/images/Links.svg';
import linkIconBlack from '../../assets/images/Open Link.svg';

import chevronIcon from '../../assets/images/Dropdown.svg';
import closeIcon from '../../assets/images/Close.svg';
import qrIcon from '../../assets/images/Visual__search.svg';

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

    const [email, setEmail] = useState('');
    const [role, setRole] = useState<Role>('viewer');
    const [isCopyMenuOpen, setIsCopyMenuOpen] = useState(false);
    const [isQrOpen, setIsQrOpen] = useState(false);

    const dialogRef = useRef<HTMLDivElement>(null);
    const qrDialogRef = useRef<HTMLDivElement>(null);
    const copyMenuRef = useRef<HTMLDivElement>(null);

    const user = getUser();

    function handleOpen() {
        setEmail('');
        setRole('viewer');
        setIsCopyMenuOpen(false);
        setIsQrOpen(false);
        open();
    }

    function handleClose() {
        setIsCopyMenuOpen(false);
        setIsQrOpen(false);
        close();
    }

    function handleCopyLink() {
        setIsCopyMenuOpen(false);
        void copyLink();
    }

    function handleOpenQr() {
        if (!link) return;

        setIsCopyMenuOpen(false);
        setIsQrOpen(true);
    }

    async function handleAddAccess() {
        const sentEmail = email.trim();

        if (!sentEmail || busy) return;

        const success = await requestAccess({
            email: sentEmail,
            role
        });

        if (success) {
            setEmail(current =>
                current.trim() === sentEmail ? '' : current
            );
        }
    }

    function handlePermissionChange(
        memberEmail: string,
        value: string
    ) {
        const nextRole =
            value === 'Remove access'
                ? 'remove'
                : value === 'Can edit'
                  ? 'editor'
                  : 'viewer';

        void requestAccess({
            email: memberEmail,
            role: nextRole
        });
    }

    useEffect(() => {
        if (!isOpen || !isCopyMenuOpen) return;

        function handlePointerDown(event: PointerEvent) {
            if (!copyMenuRef.current?.contains(event.target as Node)) {
                setIsCopyMenuOpen(false);
            }
        }

        document.addEventListener('pointerdown', handlePointerDown);

        return () => {
            document.removeEventListener(
                'pointerdown',
                handlePointerDown
            );
        };
    }, [isOpen, isCopyMenuOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const previousElement =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;

        const dialog = isQrOpen
            ? qrDialogRef.current
            : dialogRef.current;

        if (!dialog) return;

        function getFocusableElements() {
            if (!dialog) return [];

            return Array.from(
                dialog.querySelectorAll<HTMLElement>(
                    'button:not(:disabled), input:not(:disabled), ' +
                    'a[href], [tabindex]:not([tabindex="-1"])'
                )
            ).filter(element => element.getClientRects().length > 0);
        }

        const firstElement = getFocusableElements()[0];
        (firstElement ?? dialog).focus();

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Tab' || !dialog) return;

            const elements = getFocusableElements();
            const first = elements[0];
            const last = elements[elements.length - 1];

            if (!first || !last) {
                event.preventDefault();
                dialog.focus();
                return;
            }

            if (
                event.shiftKey &&
                (document.activeElement === first ||
                    document.activeElement === dialog)
            ) {
                event.preventDefault();
                last.focus();
            } else if (
                !event.shiftKey &&
                (document.activeElement === last ||
                    document.activeElement === dialog)
            ) {
                event.preventDefault();
                first.focus();
            }
        }

        dialog.addEventListener('keydown', handleKeyDown);

        return () => {
            dialog.removeEventListener('keydown', handleKeyDown);

            if (previousElement?.isConnected) {
                previousElement.focus();
            }
        };
    }, [isOpen, isQrOpen]);

    return (
        <>
            <Button
                className={className}
                text="Share"
                disabled={busy}
                onClick={handleOpen}
            />

            {isOpen && createPortal(
                <div
                    className={styles.overlay}
                    onClick={event => {
                        event.stopPropagation();

                        if (event.target === event.currentTarget) {
                            handleClose();
                        }
                    }}
                    onKeyDown={event => {
                        event.stopPropagation();

                        if (event.key !== 'Escape') return;

                        event.preventDefault();

                        if (isQrOpen) {
                            setIsQrOpen(false);
                        } else if (isCopyMenuOpen) {
                            setIsCopyMenuOpen(false);
                        } else {
                            handleClose();
                        }
                    }}
                >
                    <div
                        ref={dialogRef}
                        className={styles.dialog}
                        role="dialog"
                        aria-modal={isQrOpen ? undefined : true}
                        aria-label="Share presentation"
                        aria-hidden={isQrOpen || undefined}
                        tabIndex={-1}
                    >
                        <div className={styles.header}>
                            <strong>Share presentation</strong>

                            <div
                                ref={copyMenuRef}
                                className={styles.copyControl}
                            >
                                <Button
                                    type="button"
                                    className={styles.copy}
                                    disabled={!access || !link}
                                    aria-expanded={isCopyMenuOpen}
                                    onClick={() =>
                                        setIsCopyMenuOpen(current => !current)
                                    }
                                >
                                    <img
                                        src={linkIconBlack}
                                        alt=""
                                        className={styles.icon}
                                    />

                                    <span aria-live="polite">
                                        {copy === 'done'
                                            ? 'Copied'
                                            : 'Copy link'}
                                    </span>

                                    <img
                                        src={chevronIcon}
                                        alt=""
                                        className={styles.icon}
                                    />
                                </Button>

                                {isCopyMenuOpen && (
                                    <div className={styles.copyMenu}>
                                        <div className={styles.menuLabel}>
                                            Copy link to…
                                        </div>

                                        <Button
                                            type="button"
                                            className={styles.menuItem}
                                            onClick={handleCopyLink}
                                        >
                                            <img
                                                src={linkIcon}
                                                alt=""
                                                className={styles.icon}
                                            />
                                            <span>Presentation</span>
                                        </Button>

                                        <Button
                                            type="button"
                                            className={styles.menuItem}
                                            onClick={handleOpenQr}
                                        >
                                            <img
                                                src={qrIcon}
                                                alt=""
                                                className={styles.icon}
                                            />
                                            <span>QR code</span>
                                        </Button>
                                    </div>
                                )}
                            </div>

                            <Button
                                type="button"
                                className={styles.close}
                                aria-label="Close share dialog"
                                onClick={handleClose}
                            >
                                <img
                                    src={closeIcon}
                                    alt=""
                                    className={styles.icon}
                                />
                            </Button>
                        </div>

                        <div className={styles.body}>
                            {copy === 'manual' && (
                                <div className={styles.manual}>
                                    <span>Copy this link:</span>

                                    <div className={styles.link}>
                                        {link}
                                    </div>
                                </div>
                            )}

                            {access?.role === 'owner' && (
                                <form
                                    className={styles.form}
                                    onSubmit={event => {
                                        event.preventDefault();
                                        void handleAddAccess();
                                    }}
                                >
                                    <div className={styles.field}>
                                        <TextInput
                                            unstyled
                                            type="email"
                                            aria-label="Account email"
                                            value={email}
                                            placeholder="Account email"
                                            disabled={busy}
                                            onChange={setEmail}
                                        />

                                        <Select
                                            compact
                                            className={styles.permission}
                                            disabled={busy}
                                            title="Permission"
                                            value={
                                                role === 'editor'
                                                    ? 'Can edit'
                                                    : 'Can view'
                                            }
                                            options={['Can view', 'Can edit']}
                                            onChange={value =>
                                                setRole(
                                                    value === 'Can edit'
                                                        ? 'editor'
                                                        : 'viewer'
                                                )
                                            }
                                        />
                                    </div>

                                    <Button
                                        type="submit"
                                        className={styles.grant}
                                        text="Add"
                                        disabled={busy || !email.trim()}
                                    />
                                </form>
                            )}

                            {error && (
                                <div
                                    role="alert"
                                    className={styles.error}
                                >
                                    {error}
                                </div>
                            )}

                            {busy && !access && (
                                <p
                                    role="status"
                                    className={styles.loading}
                                >
                                    Loading…
                                </p>
                            )}

                            {access && (
                                <>
                                    <p className={styles.label}>
                                        {access.role === 'owner'
                                            ? 'Who has access'
                                            : 'Your access'}
                                    </p>

                                    <div
                                        className={styles.list}
                                        aria-busy={busy}
                                    >
                                        <div className={styles.row}>
                                            <span
                                                className={`${styles.avatar} ${styles.ownAvatar}`}
                                            >
                                                {user?.email
                                                    ?.charAt(0)
                                                    .toUpperCase() ?? '?'}
                                            </span>

                                            <span
                                                className={styles.name}
                                                title={user?.email}
                                            >
                                                {user?.email?.split('@')[0] ??
                                                    'User'}{' '}
                                                (you)
                                            </span>

                                            <span className={styles.role}>
                                                {access.role === 'owner'
                                                    ? 'Owner'
                                                    : access.role === 'editor'
                                                      ? 'Can edit'
                                                      : 'Can view'}
                                            </span>
                                        </div>

                                        {access.members
                                            .filter(member =>
                                                member.email.toLowerCase() !==
                                                user?.email?.toLowerCase()
                                            )
                                            .map(member => (
                                                <div
                                                    key={member.email}
                                                    className={styles.row}
                                                >
                                                    <span className={styles.avatar}>
                                                        {member.email
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </span>

                                                    <span
                                                        className={styles.name}
                                                        title={member.email}
                                                    >
                                                        {member.email}
                                                    </span>

                                                    {access.role === 'owner' ? (
                                                        <Select
                                                            compact
                                                            className={styles.permission}
                                                            disabled={busy}
                                                            title={member.email}
                                                            value={
                                                                member.role === 'editor'
                                                                    ? 'Can edit'
                                                                    : 'Can view'
                                                            }
                                                            options={[
                                                                'Can view',
                                                                'Can edit',
                                                                'Remove access'
                                                            ]}
                                                            onChange={value =>
                                                                handlePermissionChange(
                                                                    member.email,
                                                                    value
                                                                )
                                                            }
                                                        />
                                                    ) : (
                                                        <span className={styles.role}>
                                                            {member.role === 'editor'
                                                                ? 'Can edit'
                                                                : 'Can view'}
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {isQrOpen && (
                        <div
                            className={styles.qrOverlay}
                            onClick={event => {
                                event.stopPropagation();

                                if (event.target === event.currentTarget) {
                                    setIsQrOpen(false);
                                }
                            }}
                        >
                            <div
                                ref={qrDialogRef}
                                className={`${styles.dialog} ${styles.qrDialog}`}
                                role="dialog"
                                aria-modal="true"
                                aria-label="Presentation QR code"
                                tabIndex={-1}
                            >
                                <div className={styles.header}>
                                    <strong>Presentation QR code</strong>

                                    <Button
                                        type="button"
                                        className={styles.close}
                                        aria-label="Close QR code"
                                        onClick={() => setIsQrOpen(false)}
                                    >
                                        <img
                                            src={closeIcon}
                                            alt=""
                                            className={styles.icon}
                                        />
                                    </Button>
                                </div>

                                <div className={styles.qrBody}>
                                    <div className={styles.qrCode}>
                                        <QRCodeSVG
                                            value={link}
                                            size={208}
                                            level="M"
                                            marginSize={4}
                                        />
                                    </div>

                                    <p className={styles.qrDescription}>
                                        Scan to open the presentation.
                                        Access permissions still apply.
                                    </p>

                                    <Button
                                        type="button"
                                        className={styles.qrCopy}
                                        onClick={() => void copyLink()}
                                    >
                                        <img
                                            src={linkIcon}
                                            alt=""
                                            className={styles.icon}
                                        />

                                        <span aria-live="polite">
                                            {copy === 'done'
                                                ? 'Copied'
                                                : 'Copy link'}
                                        </span>
                                    </Button>

                                    {copy === 'manual' && (
                                        <div className={styles.link}>
                                            {link}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>,
                document.body
            )}
        </>
    );
}

export default ShareButton;