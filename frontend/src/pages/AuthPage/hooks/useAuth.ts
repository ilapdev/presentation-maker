import { useState } from 'react';
import { login, register } from '../../../services/auth';
import { LoginSchema, RegisterSchema } from '../../../schemas/auth';
import { useAppDispatch } from '../../../store/hooks';
import { setToast } from '../../../store/slices/uiSlice';

function useAuth() {
    const dispatch = useAppDispatch();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (mode: 'login' | 'register') => {
        setError('');

        const result = mode === 'login'
            ? LoginSchema.safeParse({ email, password })
            : RegisterSchema.safeParse({
                email,
                password,
                passwordConfirm
            });

        if (!result.success) {
            const message = result.error.issues[0]!.message;

            setError(message);

            dispatch(setToast({
                message,
                type: 'error'
            }));

            return false;
        }

        setLoading(true);

        try {
            if (mode === 'login') {
                await login(result.data.email, result.data.password);

                dispatch(setToast({
                    message: 'Successfully signed in',
                    type: 'success'
                }));
            } else {
                await register(result.data.email, result.data.password);

                dispatch(setToast({
                    message: 'Account created',
                    type: 'success'
                }));
            }

            return true;
        } catch {
            setError(
                mode === 'login'
                    ? 'Не удалось войти в аккаунт'
                    : 'Не удалось зарегистрироваться'
            );

            dispatch(setToast({
                message: mode === 'login'
                    ? 'Failed to sign in'
                    : 'Failed to create account',
                type: 'error'
            }));

            return false;
        } finally {
            setLoading(false);
        }
    };

    return {
        email,
        setEmail,
        password,
        setPassword,
        passwordConfirm,
        setPasswordConfirm,
        error,
        loading,
        handleSubmit
    };
}

export default useAuth;