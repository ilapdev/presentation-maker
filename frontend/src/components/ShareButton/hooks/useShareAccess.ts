import { useRef, useState } from 'react';
import { accessRequest } from '../../../services/access';
import { logout } from '../../../services/auth';
import type {
    Access,
    AccessChange
} from '../../../services/access';

export type {
    AccessChange
} from '../../../services/access';


type CopyState = 'idle' | 'done' | 'manual';

function redirectToLogin(): void {
    logout();
    window.location.href = '/login';
}

function useShareAccess(presentationId: string) {
    const [isOpen, setIsOpen] = useState(false);
    const [access, setAccess] = useState<Access>();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [copy, setCopy] = useState<CopyState>('idle');

    const isRequestPending = useRef(false);

    const link = `${window.location.origin}/view/${encodeURIComponent(presentationId)}`;

    async function requestAccess(change?: AccessChange): Promise<boolean> {
        if (isRequestPending.current) {
            return false;
        }

        isRequestPending.current = true;

        setBusy(true);
        setError('');
        setCopy('idle');

        try {
            const accessData = await accessRequest(
                presentationId,
                change
            );

            setAccess(accessData);

            return true;
        } catch (requestError) {
            if (
                requestError instanceof Error &&
                'status' in requestError &&
                requestError.status === 401
            ) {
                redirectToLogin();

                return false;
            }

            const message = requestError instanceof Error
                ? requestError.message
                : 'Request failed';

            setError(message);

            return false;
        } finally {
            isRequestPending.current = false;
            setBusy(false);
        }
    }

    function open() {
        setAccess(undefined);
        setCopy('idle');
        setIsOpen(true);

        void requestAccess();
    }

    function close() {
        setIsOpen(false);
    }

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(link);

            setCopy('done');
        } catch {
            setCopy('manual');
        }
    }

    return {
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
    };
}

export default useShareAccess;