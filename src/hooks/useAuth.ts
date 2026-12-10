import { useState } from 'react';
import { login, register } from '../services/auth';

function useAuth() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (mode: 'login' | 'register') => {
        setError('');

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            setError('Введите корректный email');
            return false;
        }

        if (password.length < 6) {
            setError('Пароль должен содержать минимум 6 символов');
            return false;
        }

        setLoading(true);

        try {
            if (mode === 'login') {
                await login(email, password);
            } else {
                await register(email, password);
            }

            return true;
        } catch {
            setError(
                mode === 'login'
                    ? 'Не удалось войти в аккаунт'
                    : 'Не удалось зарегистрироваться'
            );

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
        error,
        loading,
        handleSubmit
    };
}

export default useAuth;