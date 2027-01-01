import Button from '../Button/Button';
import googleLogo from '../../assets/images/google.svg';

import { useGoogleLogin } from './hooks/useGoogleLogin';

type GoogleLoginProps = {
    className?: string;
};

function GoogleLogin({ className }: GoogleLoginProps) {
    const {
        isReady,
        isBusy,
        error,
        handleLogin
    } = useGoogleLogin();

    return (
        <>
            <Button
                className={className}
                disabled={!isReady || isBusy}
                onClick={handleLogin}
            >
                <img src={googleLogo} alt="" />

                <span>
                    {isBusy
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