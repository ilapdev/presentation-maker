import { useEffect, useState } from 'react';
import Button from '../Button/Button';
import TextInput from '../TextInput/TextInput';
import Select from '../Select/Select';
import { getUser } from '../../services/auth';
import type { Role } from '../../services/access';
import useShareAccess from './hooks/useShareAccess';
import styles from './ShareButton.module.css';
import closeIcon from '../../assets/images/Close.svg';

type ShareButtonProps = {
    id: string;
    className?: string;
};

function ShareButton({
    id,
    className
}: ShareButtonProps) {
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

    const user = getUser();

    function handleOpen() {
        setEmail('');
        setRole('viewer');

        open();
    }

    async function handleAddAccess() {
        if (!email.trim()) return;

        const sentEmail = email.trim();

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
        const nextRole = value === 'Remove access'
            ? 'remove'
            : value === 'Can edit'
                ? 'editor'
                : 'viewer';

        void requestAccess({
            email: memberEmail,
            role: nextRole
        });
    }

    return (
        <>
            <Button
                className={className}
                text="Share"
                disabled={busy}
                onClick={handleOpen}
            />

            {isOpen && (
                <div
                    className={styles.overlay}
                    onClick={event => {
                        event.stopPropagation();

                        if (event.target === event.currentTarget) {
                            close();
                        }
                    }}
                >
                    <div
                        className={styles.dialog}
                        onKeyDown={event => event.stopPropagation()}
                    >
                        <div className={styles.body}>
                            <div className={styles.header}>
                                <strong>Share presentation</strong>

                                <Button
                                    className={styles.copy}
                                    disabled={!access}
                                    onClick={copyLink}
                                >
                                    <span aria-live="polite">
                                        {copy === 'done'
                                            ? 'Copied'
                                            : 'Copy link'}
                                    </span>
                                </Button>

                                <Button
                                    className={styles.close}
                                    title="Close"
                                    onClick={close}
                                >
                                    <img
                                        src={closeIcon}
                                        alt=""
                                        width={25}
                                        height={25}
                                    />
                                </Button>
                            </div>

                            {copy === 'manual' && (
                                <div className={styles.manual}>
                                    <span>Copy this link:</span>

                                    <div className={styles.link}>
                                        {link}
                                    </div>
                                </div>
                            )}

                            {access?.role === 'owner' && (
                                <div className={styles.form}>
                                    <div className={styles.field}>
                                        <TextInput
                                            value={email}
                                            placeholder="Account email"
                                            onChange={value => {
                                                if (busy) return;

                                                setEmail(value);
                                            }}
                                        />

                                        <Select
                                            compact
                                            className={styles.permission}
                                            disabled={busy}
                                            title="Permission"
                                            value={role === 'editor'
                                                ? 'Can edit'
                                                : 'Can view'}
                                            options={[
                                                'Can view',
                                                'Can edit'
                                            ]}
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
                                        className={styles.grant}
                                        text="Add"
                                        disabled={busy || !email.trim()}
                                        onClick={handleAddAccess}
                                    />
                                </div>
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
                                <div role="status">
                                    Loading…
                                </div>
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
                                            <span className={styles.avatar}>
                                                {user?.email
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </span>

                                            <span
                                                className={styles.name}
                                                title={user?.email}
                                            >
                                                {user?.email.split('@')[0]} (you)
                                            </span>

                                            <span className={styles.role}>
                                                {access.role === 'owner'
                                                    ? 'Owner'
                                                    : access.role === 'editor'
                                                        ? 'Can edit'
                                                        : 'Can view'}
                                            </span>
                                        </div>

                                        {access.members.map(member => (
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

                                                <Select
                                                    compact
                                                    className={styles.permission}
                                                    disabled={busy}
                                                    title={member.email}
                                                    value={member.role === 'editor'
                                                        ? 'Can edit'
                                                        : 'Can view'}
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
                                            </div>
                                        ))}
                                    </div>

                                    <div className={styles.footer}>
                                        Only people with access can open the link.
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default ShareButton;
