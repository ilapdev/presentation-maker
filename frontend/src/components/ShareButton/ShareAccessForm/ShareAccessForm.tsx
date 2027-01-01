import { useState } from 'react';
import type { FormEvent } from 'react';

import Button from '../../Button/Button';
import TextInput from '../../TextInput/TextInput';
import Select from '../../Select/Select';

import type { Role } from '../../../services/access';
import type { AccessChange } from '../hooks/useShareAccess';

import {
    PERMISSION_NAMES,
    PERMISSION_OPTIONS
} from '../../../domain/sharebutton';

import styles from '../ShareButton.module.css';

type ShareAccessFormProps = {
    busy: boolean;
    onAddAccess: (change: AccessChange) => Promise<boolean>;
};

function ShareAccessForm({
    busy,
    onAddAccess
}: ShareAccessFormProps) {
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<Role>('viewer');

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const accountEmail = email.trim();

        if (!accountEmail || busy) return;

        const success = await onAddAccess({
            email: accountEmail,
            role
        });

        if (success) {
            setEmail('');
        }
    }

    function handleRoleChange(value: string) {
        setRole(value === 'Can edit' ? 'editor' : 'viewer');
    }

    return (
        <form
            className={styles.form}
            onSubmit={handleSubmit}
        >
            <div className={styles.field}>
                <TextInput
                    unstyled
                    type="email"
                    aria-label="Account email"
                    placeholder="Account email"
                    value={email}
                    disabled={busy}
                    onChange={setEmail}
                />

                <Select
                    compact
                    className={styles.permission}
                    title="Permission"
                    value={PERMISSION_NAMES[role]}
                    options={PERMISSION_OPTIONS}
                    disabled={busy}
                    onChange={handleRoleChange}
                />
            </div>

            <Button
                type="submit"
                className={styles.grant}
                text="Add"
                disabled={busy || !email.trim()}
            />
        </form>
    );
}

export default ShareAccessForm;