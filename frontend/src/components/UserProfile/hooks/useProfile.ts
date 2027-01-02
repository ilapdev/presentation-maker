import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    getProfile,
    getReceivedComments,
    changePassword
} from '../../../services/profile';

import type {
    ProfileData,
    ReceivedComment
} from '../../../services/profile';

import { getUser, logout } from '../../../services/auth';

import {
    flushRealtime,
    getRealtimeStatus
} from '../../../services/realtime';

import { useAppDispatch } from '../../../store/hooks';
import { setToast } from '../../../store/slices/uiSlice';

type ProfileTab = 'profile' | 'comments';

export function useProfile(activeTab: ProfileTab) {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [profileReloadCount, setProfileReloadCount] = useState(0);

    const [comments, setComments] = useState<ReceivedComment[]>([]);
    const [offset, setOffset] = useState(0);
    const [nextOffset, setNextOffset] = useState<number | null>(null);
    const [commentsReloadCount, setCommentsReloadCount] = useState(0);
    const [isCommentsLoading, setIsCommentsLoading] = useState(true);
    const [commentsError, setCommentsError] = useState('');

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [passwordError, setPasswordError] = useState('');

    const pendingRef = useRef(false);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        setIsLoading(true);
        setError('');

        async function loadProfile() {
            try {
                const data = await getProfile(controller.signal);

                if (!controller.signal.aborted) {
                    setProfile(data);
                }
            } catch (reason) {
                if (!controller.signal.aborted) {
                    setError(
                        reason instanceof Error
                            ? reason.message
                            : 'Не удалось загрузить профиль.'
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }

        void loadProfile();

        return () => controller.abort();
    }, [profileReloadCount]);

    useEffect(() => {
        if (activeTab !== 'comments') return;

        const controller = new AbortController();

        setIsCommentsLoading(true);
        setCommentsError('');

        async function loadComments() {
            try {
                const page = await getReceivedComments(
                    offset,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setComments(previous => {
                    if (offset === 0) return page.comments;

                    const existingIds = new Set(
                        previous.map(comment => comment.id)
                    );

                    const newComments = page.comments.filter(
                        comment => !existingIds.has(comment.id)
                    );

                    return [...previous, ...newComments];
                });

                setNextOffset(page.nextOffset);
            } catch (reason) {
                if (!controller.signal.aborted) {
                    setCommentsError(
                        reason instanceof Error
                            ? reason.message
                            : 'Не удалось загрузить комментарии.'
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsCommentsLoading(false);
                }
            }
        }

        void loadComments();

        return () => controller.abort();
    }, [activeTab, offset, commentsReloadCount]);

    function reloadProfile() {
        setProfileReloadCount(previous => previous + 1);
    }

    function refreshComments() {
        if (isCommentsLoading) return;

        setOffset(0);
        setCommentsReloadCount(previous => previous + 1);
    }

    function retryComments() {
        if (isCommentsLoading) return;

        setCommentsReloadCount(previous => previous + 1);
    }

    function loadMoreComments() {
        if (isCommentsLoading || nextOffset === null) return;

        setOffset(nextOffset);
    }

    async function handlePasswordSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (pendingRef.current) return;

        setPasswordError('');

        if (!currentPassword) {
            setPasswordError('Введите текущий пароль.');
            return;
        }

        if (Array.from(newPassword).length < 15) {
            setPasswordError(
                'Новый пароль должен содержать минимум 15 символов.'
            );
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setPasswordError(
                'Новый пароль слишком длинный. Сократите его.'
            );
            return;
        }

        if (newPassword !== passwordConfirm) {
            setPasswordError('Пароли не совпадают.');
            return;
        }

        const userId = getUser()?.id;

        if (!userId) {
            setPasswordError('Сеанс завершён. Войдите заново.');
            return;
        }

        pendingRef.current = true;
        setIsSaving(true);

        try {
            const sync = getRealtimeStatus();

            if (sync.dirty || sync.status === 'saving') {
                await flushRealtime();
            }

            await changePassword(
                currentPassword,
                newPassword
            );

            if (getUser()?.id !== userId) return;

            logout();

            dispatch(setToast({
                message: 'Пароль изменён. Войдите с новым паролем.',
                type: 'success'
            }));

            navigate('/login', { replace: true });
        } catch (reason) {
            if (mountedRef.current) {
                setPasswordError(
                    reason instanceof Error
                        ? reason.message
                        : 'Не удалось изменить пароль.'
                );
            }
        } finally {
            pendingRef.current = false;

            if (mountedRef.current) {
                setIsSaving(false);
            }
        }
    }

    return {
        profile,
        isLoading,
        error,
        reloadProfile,
        comments,
        isCommentsLoading,
        commentsError,
        hasMoreComments: nextOffset !== null,
        refreshComments,
        retryComments,
        loadMoreComments,
        currentPassword,
        setCurrentPassword,
        newPassword,
        setNewPassword,
        passwordConfirm,
        setPasswordConfirm,
        isSaving,
        passwordError,
        handlePasswordSubmit
    };
    
}

export type ProfileState = ReturnType<typeof useProfile>;