import Select from '../../Select/Select';

import type { Access, Role } from '../../../services/access';
import type { AccessChange } from '../hooks/useShareAccess';

import {
    PERMISSION_NAMES,
    MEMBER_OPTIONS
} from '../../../domain/sharebutton';

import styles from '../ShareButton.module.css';

type ShareMembersProps = {
    access: Access;
    userEmail?: string;
    busy: boolean;
    onChangeAccess: (change: AccessChange) => Promise<boolean>;
};

function ShareMembers({
    access,
    userEmail,
    busy,
    onChangeAccess
}: ShareMembersProps) {
    const isOwner = access.role === 'owner';

    const members = access.members.filter(member =>
        member.email.toLowerCase() !== userEmail?.toLowerCase()
    );

    function handlePermissionChange(email: string, value: string) {
        let role: Role | 'remove';

        switch (value) {
            case 'Can view':
                role = 'viewer';
                break;

            case 'Can edit':
                role = 'editor';
                break;

            case 'Remove access':
                role = 'remove';
                break;

            default:
                return;
        }

        void onChangeAccess({ email, role });
    }

    return (
        <>
            <p className={styles.label}>
                {isOwner ? 'Who has access' : 'Your access'}
            </p>

            <div className={styles.list} aria-busy={busy}>
                <div className={styles.row}>
                    <span
                        className={`${styles.avatar} ${styles.ownAvatar}`}
                    >
                        {userEmail?.charAt(0).toUpperCase() ?? '?'}
                    </span>

                    <span className={styles.name} title={userEmail}>
                        {userEmail?.split('@')[0] ?? 'User'} (you)
                    </span>

                    <span className={styles.role}>
                        {PERMISSION_NAMES[access.role]}
                    </span>
                </div>

                {members.map(member => (
                    <div
                        key={member.email}
                        className={styles.row}
                    >
                        <span className={styles.avatar}>
                            {member.email.charAt(0).toUpperCase()}
                        </span>

                        <span
                            className={styles.name}
                            title={member.email}
                        >
                            {member.email}
                        </span>

                        {isOwner ? (
                            <Select
                                compact
                                className={styles.permission}
                                title={member.email}
                                value={PERMISSION_NAMES[member.role]}
                                options={MEMBER_OPTIONS}
                                disabled={busy}
                                onChange={value =>
                                    handlePermissionChange(
                                        member.email,
                                        value
                                    )
                                }
                            />
                        ) : (
                            <span className={styles.role}>
                                {PERMISSION_NAMES[member.role]}
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </>
    );
}

export default ShareMembers;