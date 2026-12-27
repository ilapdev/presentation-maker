import { useCallback, useRef, useState, useEffect } from 'react';
import { accessRequest, type Access, type Role } from '../../../services/access';
import { logout } from '../../../services/auth';

export type AccessChange = {
    email: string;
    role: Role | 'remove';
};

type CopyState = 'idle' | 'done' | 'manual';

function handleAuthFailure(): void {
    logout();
    window.location.href = '/login';
}

function useShareAccess(id: string) {
    const [isOpen, setIsOpen] = useState(false);
    const [access, setAccess] = useState<Access>();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [copy, setCopy] = useState<CopyState>('idle');

    const pendingRef = useRef(false);

    const link = `${location.origin}/editor/${encodeURIComponent(id)}`;

    async function requestAccess(change?: AccessChange): Promise<boolean> {
        if (pendingRef.current) return false;

        pendingRef.current = true;

        setBusy(true);
        setError('');
        setCopy('idle');

        try {
            setAccess(await accessRequest(id, change));

            return true;
        } catch (reason) {
            if (reason instanceof Error && 'status' in reason && reason.status === 401) {
                handleAuthFailure();

                return false;
            }

            setError(reason instanceof Error ? reason.message : 'Request failed');

            return false;
        } finally {
            pendingRef.current = false;
            setBusy(false);
        }
    }

    function open() {
        setAccess(undefined);
        setCopy('idle');
        setIsOpen(true);

        void requestAccess();
    }

    const close = useCallback(() => {
        setIsOpen(false);
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        }

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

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
