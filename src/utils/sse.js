// Server-Sent Events (SSE) utility for realtime updates

import { ENV } from '@configs/env';

export const openSSE = (path, options = {}) => {
    const { withCredentials = true } = options;
    const token = localStorage.getItem('access_token');
    const url = `${ENV.API_URL}${path}${token ? `?token=${token}` : ''}`;

    const eventSource = new EventSource(url, { withCredentials });

    return eventSource;
};

