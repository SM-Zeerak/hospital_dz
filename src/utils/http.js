// Axios HTTP client with JWT authentication

import axios from 'axios';
import { ENV } from '@configs/env';
import { firebaseService } from '@services/firebase.service';

const http = axios.create({
    baseURL: ENV.API_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to attach Firebase JWT token
http.interceptors.request.use(
    async (config) => {
        let token = firebaseService.getStoredToken();
        if (!token) {
            token = await firebaseService.getIdToken();
        }
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
http.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            await firebaseService.logout();
            window.location.href = '/auth/login';
        }
        return Promise.reject(error);
    }
);

export default http;

