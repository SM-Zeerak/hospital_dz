// Alert context provider for stackable alert notifications

import { createContext, useContext, useState, useCallback } from 'react';
import AlertManager from '@components/ui/AlertManager';

const AlertContext = createContext(null);

export const AlertProvider = ({ children }) => {
    const [alerts, setAlerts] = useState([]);

    const showAlert = useCallback((type, message, description, duration = 4500) => {
        const id = Date.now() + Math.random();
        const newAlert = { id, type, message, description };

        setAlerts((prev) => {
            const updated = [...prev, newAlert];
            if (updated.length > 3) {
                return updated.slice(-3);
            }
            return updated;
        });

        if (duration > 0) {
            setTimeout(() => {
                setAlerts((prev) => prev.filter((alert) => alert.id !== id));
            }, duration);
        }

        return id;
    }, []);

    const removeAlert = useCallback((id) => {
        setAlerts((prev) => prev.filter((alert) => alert.id !== id));
    }, []);

    const clearAll = useCallback(() => {
        setAlerts([]);
    }, []);

    return (
        <AlertContext.Provider value={{ showAlert, removeAlert, clearAll }}>
            <AlertManager alerts={alerts} onRemove={removeAlert} />
            {children}
        </AlertContext.Provider>
    );
};

export const useAlert = () => {
    const context = useContext(AlertContext);
    if (!context) {
        throw new Error('useAlert must be used within AlertProvider');
    }
    return context;
};

