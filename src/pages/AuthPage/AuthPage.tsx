import styles from './AuthPage.module.css';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import type { FormEvent } from 'react';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/Button/Button';
import googleLogo from '../../assets/images/google.svg';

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

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const success = await handleSubmit(
            isLogin ? 'login' : 'register'
        );

        if (!success) return;

        if (isLogin) {
            navigate('/', { replace: true });
        } else {
            setPassword('');
            setPasswordConfirm('');
            navigate('/login');
        }
    };

    return (
        <main className={styles.container}>
            <div className={styles.authContent}>
                <h1 className={styles.title}>
                    {isLogin
                        ? 'Sign in to Maker'
                        : 'Create your account'}
                </h1>

                <div className={styles.googleSection}>
                    <Button
                        className={styles.googleButton}
                        type="button"
                        disabled
                        title="Not implemented yet"
                    >
                        <img src={googleLogo} alt="" />
                        <span>Continue with Google</span>
                    </Button>

                    <span className={styles.separator}>
                        or
                    </span>
                </div>

                <form
                    className={styles.form}
                    onSubmit={onSubmit}
                    noValidate
                >
                    <div className={styles.fields}>
                        <label className={styles.field}>
                            <span>EMAIL</span>

                            <input
                                type="email"
                                name="email"
                                value={email}
                                autoComplete="email"
                                onChange={(event) => setEmail(event.target.value)}
                                disabled={loading}
                            />
                        </label>

                        <label className={styles.field}>
                            <span>PASSWORD</span>

                            <input
                                className={styles.password}
                                type="password"
                                name="password"
                                value={password}
                                autoComplete={
                                    isLogin
                                        ? 'current-password'
                                        : 'new-password'
                                }
                                onChange={(event) => setPassword(event.target.value)}
                                disabled={loading}
                            />
                        </label>

                        {!isLogin && (
                            <label className={styles.field}>
                                <span>CONFIRM PASSWORD</span>

                                <input
                                    className={styles.password}
                                    type="password"
                                    name="passwordConfirm"
                                    value={passwordConfirm}
                                    autoComplete="new-password"
                                    onChange={(event) => setPasswordConfirm(event.target.value)}
                                    disabled={loading}
                                />
                            </label>
                        )}
                    </div>

                    {error && (
                        <p className={styles.error} role="alert">
                            {error}
                        </p>
                    )}

                    <Button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading}
                        text={
                            loading
                                ? 'Loading...'
                                : isLogin
                                    ? 'Log in'
                                    : 'Create account'
                        }
                    />
                </form>

                <div className={styles.links}>
                    <div className={styles.account}>
                        <span>
                            {isLogin
                                ? 'No account?'
                                : 'Already have an account?'}
                        </span>

                        <Link
                            className={styles.link}
                            to={isLogin ? '/register' : '/login'}
                        >
                            {isLogin ? 'Create one' : 'Log in'}
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default AuthPage;