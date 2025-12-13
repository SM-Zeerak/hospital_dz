// Authentication service for login, register, password reset, etc.

import http from '@utils/http';

export const authService = {
    login: async (credentials) => {
        const { data } = await http.post('/auth/login', credentials);
        return data;
    },

    register: async (userData) => {
        const { data } = await http.post('/auth/register', userData);
        return data;
    },

    sendOtp: async (email) => {
        const { data } = await http.post('/auth/send-otp', { email });
        return data;
    },

    verifyOtp: async (email, otp) => {
        const { data } = await http.post('/auth/verify-otp', { email, otp });
        return data;
    },

    requestPasswordReset: async (email) => {
        const { data } = await http.post('/auth/forgot-password', { email });
        return data;
    },

    resetPassword: async (token, password) => {
        const { data } = await http.post('/auth/reset-password', { token, password });
        return data;
    },
};

