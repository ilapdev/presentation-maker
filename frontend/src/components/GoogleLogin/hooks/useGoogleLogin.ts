import { useEffect, useRef, useState } from 'react';
import { loginWithGoogleCode } from '../../../services/auth';
import { useNavigate, useLocation } from 'react-router-dom';
import getLoginDestination from '../../../functions/getLoginDestination';

const GOOGLE_SCRIPT_ID = 'google-identity-script';
const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

type GoogleCodeResponse = {
    code?: string;
    error?: string;
};

type GoogleCodeClient = {
    requestCode: () => void;
};

type GoogleIdentity = {
    accounts: {
        oauth2: {
            initCodeClient: (options: {
                client_id: string;
                scope: string;
                ux_mode: 'popup';
                select_account: boolean;
                callback: (response: GoogleCodeResponse) => void;
                error_callback: () => void;
            }) => GoogleCodeClient;
        };
    };
};

export function useGoogleLogin() {
    const navigate = useNavigate();
    const location = useLocation();
    const destination = getLoginDestination(location.state);

    const clientRef = useRef<GoogleCodeClient | null>(null);

    const [isReady, setIsReady] = useState(false);
    const [isBusy, setIsBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let isCancelled = false;

        const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

        async function handleGoogleResponse(response: GoogleCodeResponse) {
            if (isCancelled) {
                return;
            }

            if (!response.code || response.error) {
                setIsBusy(false);
                setError('Google sign-in was not completed');
                return;
            }

            try {
                await loginWithGoogleCode(response.code);

                if (!isCancelled) {
                    navigate(destination, { replace: true });
                }
            } catch (error) {
                if (!isCancelled) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'Google sign-in failed'
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsBusy(false);
                }
            }
        }

        function handleGoogleError() {
            if (!isCancelled) {
                setIsBusy(false);
                setError('Google window was closed or blocked');
            }
        }

        function initializeGoogle() {
            if (isCancelled || clientRef.current) {
                return;
            }

            const google = (
                window as Window & { google?: GoogleIdentity }
            ).google;

            if (!google?.accounts.oauth2) {
                return;
            }

            if (!googleClientId) {
                setError('Google Client ID is not configured');
                return;
            }

            clientRef.current = google.accounts.oauth2.initCodeClient({
                client_id: googleClientId,
                scope: 'openid email profile',
                ux_mode: 'popup',
                select_account: true,
                callback: handleGoogleResponse,
                error_callback: handleGoogleError
            });

            setIsReady(true);
        }

        function handleScriptError() {
            if (!isCancelled) {
                setError('Failed to load Google sign-in');
            }
        }

        const existingScript = document.getElementById(
            GOOGLE_SCRIPT_ID
        ) as HTMLScriptElement | null;

        const script = existingScript ?? document.createElement('script');

        script.addEventListener('load', initializeGoogle);
        script.addEventListener('error', handleScriptError);

        if (!existingScript) {
            script.id = GOOGLE_SCRIPT_ID;
            script.src = GOOGLE_SCRIPT_URL;
            script.async = true;

            document.head.appendChild(script);
        }

        initializeGoogle();

        return () => {
            isCancelled = true;
            clientRef.current = null;

            script.removeEventListener('load', initializeGoogle);
            script.removeEventListener('error', handleScriptError);
        };
    }, [navigate, destination]);

    function handleLogin() {
        if (!clientRef.current || isBusy) {
            return;
        }

        setError('');
        setIsBusy(true);

        clientRef.current.requestCode();
    }

    return {
        isReady,
        isBusy,
        error,
        handleLogin
    };
}