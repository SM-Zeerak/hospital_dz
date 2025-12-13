// Notification context provider for Ant Design notifications

import { createContext, useContext } from 'react';
import { notification } from 'antd';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
    const [notificationApi, contextHolder] = notification.useNotification();

    const showNotification = (type, message, description, duration = 4.5, placement = 'topRight') => {
        notificationApi[type]({
            message,
            description,
            duration,
            placement,
        });
    };

    return (
        <NotificationContext.Provider value={{ showNotification }}>
            {contextHolder}
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within NotificationProvider');
    }
    return context;
};

