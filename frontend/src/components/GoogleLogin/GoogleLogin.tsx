import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../Button/Button';
import googleLogo from '../../assets/images/google.svg';
import { loginWithGoogleCode } from '../../services/auth';

type CodeResponse = {
    code?: string;
    error?: string;
};

type GoogleIdentity = {
    accounts: {
        oauth2: {
            initCodeClient: (options: {
                client_id: string;
                scope: string;
                ux_mode: 'popup';
                select_account: boolean;
                callback: (response: CodeResponse) => void;
                error_callback: () => void;
            }) => {
                requestCode: () => void;
            };
        };
    };
};

type GoogleLoginProps = {
    className?: string;
};

function GoogleLogin({ className }: GoogleLoginProps) {
    const navigate = useNavigate();
    const clientRef = useRef<{ requestCode: () => void } | null>(null);
    const [ready, setReady] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;

        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

        function initialize() {
            if (cancelled || clientRef.current) {
                return;
            }

            const google = (
                window as Window & { google?: GoogleIdentity }
            ).google;

            if (!google?.accounts.oauth2) {
                return;
            }

            if (!clientId) {
                setError('Google Client ID is not configured');
                return;
            }

            clientRef.current =
                google.accounts.oauth2.initCodeClient({
                    client_id: clientId,
                    scope: 'openid email profile',
                    ux_mode: 'popup',
                    select_account: true,
                    callback: async response => {
                        if (cancelled) {
                            return;
                        }

                        if (!response.code || response.error) {
                            setBusy(false);
                            setError('Google sign-in was not completed');
                            return;
                        }

                        try {
                            await loginWithGoogleCode(response.code);

                            if (!cancelled) {
                                navigate('/', { replace: true });
                            }
                        } catch (reason) {
                            if (!cancelled) {
                                setError(
                                    reason instanceof Error
                                        ? reason.message
                                        : 'Google sign-in failed'
                                );
                            }
                        } finally {
                            if (!cancelled) {
                                setBusy(false);
                            }
                        }
                    },
                    error_callback: () => {
                        if (!cancelled) {
                            setBusy(false);
                            setError('Google window was closed or blocked');
                        }
                    }
                });

            setReady(true);
        }

        function scriptError() {
            if (!cancelled) {
                setError('Failed to load Google sign-in');
            }
        }

        const scriptId = 'google-identity-script';
        let script = document.getElementById(
            scriptId
        ) as HTMLScriptElement | null;

        if (!script) {
            script = document.createElement('script');
            script.id = scriptId;
            script.src = 'https://accounts.google.com/gsi/client';
            script.async = true;
            document.head.appendChild(script);
        }

        script.addEventListener('load', initialize);
        script.addEventListener('error', scriptError);

        initialize();

        return () => {
            cancelled = true;
            clientRef.current = null; 
            script.removeEventListener('load', initialize);
            script.removeEventListener('error', scriptError);
        };
    }, [navigate]);

    function handleClick() {
        if (!clientRef.current || busy) {
            return;
        }

        setError('');
        setBusy(true);
        clientRef.current.requestCode();
    }

    return (
        <>
            <Button
                className={className}
                type="button"
                disabled={!ready || busy}
                onClick={handleClick}
            >
                <img src={googleLogo} alt="" />
                <span>
                    {busy
                        ? 'Connecting to Google...'
                        : 'Continue with Google'}
                </span>
            </Button>

            {error && (
                <p role="alert">
                    {error}
                </p>
            )}
        </>
    );
}

export default GoogleLogin;
