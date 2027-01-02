import TextInput from '../../components/TextInput/TextInput';
import styles from './AuthPage.module.css';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import type { FormEvent } from 'react';
import useAuth from './hooks/useAuth';
import Button from '../../components/Button/Button';
import GoogleLogin from '../../components/GoogleLogin/GoogleLogin';
import getLoginDestination from '../../functions/getLoginDestination';

function AuthPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const isLogin = location.pathname === '/login';

    const {
        email,
        setEmail,
        password,
        setPassword,
        passwordConfirm,
        setPasswordConfirm,
        error,
        loading,
        handleSubmit
    } = useAuth();

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const success = await handleSubmit(isLogin ? 'login' : 'register');

        if (!success) return;

        if (isLogin) {
            navigate('/', { replace: true });
        } else {
            setPassword('');
            setPasswordConfirm('');
            navigate('/login');
        }
    }

    return (
        <div className={styles.container}>
            <div className={styles.authContent}>
                <h1 className={styles.title}>
                    {isLogin ? 'Sign in to Basic Maker' : 'Create your account'}
                </h1>

                <div className={styles.googleSection}>
                    <GoogleLogin key={location.pathname} className={styles.googleButton} />

                    <span className={styles.separator}>or</span>
                </div>

                <form className={styles.form} onSubmit={onSubmit} noValidate>
                    <label className={styles.field}>
                        <span>EMAIL</span>

                        <TextInput
                            unstyled
                            type="email"
                            name="email"
                            value={email}
                            autoComplete="email"
                            onChange={setEmail}
                            disabled={loading}
                        />
                    </label>

                    <label className={styles.field}>
                        <span>PASSWORD</span>

                        <TextInput
                            unstyled
                            className={styles.password}
                            type="password"
                            name="password"
                            value={password}
                            autoComplete={isLogin ? 'current-password' : 'new-password'}
                            onChange={setPassword}
                            disabled={loading}
                        />
                    </label>

                    {!isLogin && (
                        <label className={styles.field}>
                            <span>CONFIRM PASSWORD</span>

                            <TextInput
                                unstyled
                                className={styles.password}
                                type="password"
                                name="passwordConfirm"
                                value={passwordConfirm}
                                autoComplete="new-password"
                                onChange={setPasswordConfirm}
                                disabled={loading}
                            />
                        </label>
                    )}

                    {error && (
                        <p className={styles.error} role="alert">
                            {error}
                        </p>
                    )}

                    <Button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading}
                        text={loading ? 'Loading...' : isLogin ? 'Log in' : 'Create account'}
                    />
                </form>

                <div className={styles.account}>
                    <span>{isLogin ? 'No account?' : 'Already have an account?'}</span>

                    <Link className={styles.link} to={isLogin ? '/register' : '/login'}>
                        {isLogin ? 'Create one' : 'Log in'}
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default AuthPage;
