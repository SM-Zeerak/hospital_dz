// Authentication hooks with Firebase integration and TanStack Query mutations

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useCallback, useEffect } from 'react';
import { firebaseService } from '@services/firebase.service';
import { useAuth as useAuthContext } from '@context/AuthProvider';
import { useAlert } from '@context/AlertProvider';
import { useMessage } from '@context/MessageProvider';

const CACHE_TIME = 5 * 60 * 1000; // 5 minutes

export const useLogin = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { setUser, setToken } = useAuthContext();
    const { showAlert } = useAlert();
    const { showMessage } = useMessage();

    return useMutation({
        mutationFn: async ({ email, password }) => {
            try {
                const result = await firebaseService.login(email, password);
                return result;
            } catch (error) {
                if (error.message === 'DEVICE_CONFLICT') {
                    throw { type: 'DEVICE_CONFLICT', message: 'You are logged in from another device. Please login again.' };
                }
                throw error;
            }
        },
        onSuccess: (data) => {
            setUser(data.user);
            setToken(data.token);
            queryClient.setQueryData(['auth', 'user'], data.user);
            queryClient.setQueryData(['auth', 'token'], data.token);
            showMessage('success', 'Login successful');
            navigate('/');
        },
        onError: (error) => {
            if (error.type === 'DEVICE_CONFLICT') {
                navigate('/auth/device-conflict');
            } else {
                showAlert('error', 'Login Failed', error.message || 'Invalid email or password');
            }
        },
        gcTime: CACHE_TIME,
    });
};

export const useRegister = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { setUser, setToken } = useAuthContext();
    const { showAlert } = useAlert();
    const { showMessage } = useMessage();

    return useMutation({
        mutationFn: async ({ email, password, displayName }) => {
            return await firebaseService.register(email, password, displayName);
        },
        onSuccess: (data) => {
            setUser(data.user);
            setToken(data.token);
            queryClient.setQueryData(['auth', 'user'], data.user);
            queryClient.setQueryData(['auth', 'token'], data.token);
            showMessage('success', 'Registration successful');
            showAlert('info', 'Email Verification', 'Please check your email to verify your account');
            navigate('/');
        },
        onError: (error) => {
            showAlert('error', 'Registration Failed', error.message || 'Failed to create account');
        },
        gcTime: CACHE_TIME,
    });
};

export const useLogout = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { setUser, setToken } = useAuthContext();
    const { showMessage } = useMessage();

    return useMutation({
        mutationFn: async () => {
            return await firebaseService.logout();
        },
        onSuccess: () => {
            setUser(null);
            setToken(null);
            queryClient.clear();
            showMessage('success', 'Logged out successfully');
            navigate('/auth/login');
        },
        onError: (error) => {
            console.error('Logout error:', error);
            setUser(null);
            setToken(null);
            queryClient.clear();
            navigate('/auth/login');
        },
        gcTime: CACHE_TIME,
    });
};

export const useResetPassword = () => {
    const { showAlert } = useAlert();
    const { showMessage } = useMessage();

    return useMutation({
        mutationFn: async ({ email }) => {
            return await firebaseService.resetPassword(email);
        },
        onSuccess: () => {
            showMessage('success', 'Password reset email sent');
            showAlert('info', 'Check Your Email', 'We sent a password reset link to your email address');
        },
        onError: (error) => {
            showAlert('error', 'Password Reset Failed', error.message || 'Failed to send reset email');
        },
        gcTime: CACHE_TIME,
    });
};

export const useCurrentUser = () => {
    const { user, token } = useAuthContext();

    return useQuery({
        queryKey: ['auth', 'user'],
        queryFn: async () => {
            if (token && user) {
                return user;
            }
            const currentUser = firebaseService.getCurrentUser();
            if (currentUser) {
                const freshToken = await firebaseService.getIdToken();
                return {
                    uid: currentUser.uid,
                    email: currentUser.email,
                    displayName: currentUser.displayName,
                    emailVerified: currentUser.emailVerified,
                };
            }
            return null;
        },
        enabled: !!token || !!user,
        staleTime: CACHE_TIME,
        gcTime: CACHE_TIME,
        initialData: user,
    });
};

export const useAuthToken = () => {
    const { token } = useAuthContext();

    return useQuery({
        queryKey: ['auth', 'token'],
        queryFn: async () => {
            if (token) {
                return token;
            }
            return await firebaseService.getIdToken();
        },
        enabled: !!token || !!firebaseService.getCurrentUser(),
        staleTime: CACHE_TIME,
        gcTime: CACHE_TIME,
        initialData: token,
    });
};

export const useAuthState = () => {
    const { user, token, loading } = useAuthContext();
    const { setUser, setToken } = useAuthContext();
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = firebaseService.onAuthStateChange(async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    const freshToken = await firebaseService.getIdToken();
                    const userData = {
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        displayName: firebaseUser.displayName,
                        emailVerified: firebaseUser.emailVerified,
                    };
                    setUser(userData);
                    setToken(freshToken);
                    firebaseService.startTokenRefresh(
                        firebaseUser,
                        (newToken) => {
                            setToken(newToken);
                        },
                        () => {
                            navigate('/auth/device-conflict');
                        }
                    );
                } catch (error) {
                    console.error('Auth state change error:', error);
                }
            } else {
                setUser(null);
                setToken(null);
                firebaseService.stopTokenRefresh();
            }
        });

        return () => unsubscribe();
    }, [setUser, setToken, navigate]);

    return { user, token, loading, isAuthenticated: !!user && !!token };
};

