// Message context provider for Ant Design message notifications

import { createContext, useContext } from 'react';
import { message } from 'antd';

const MessageContext = createContext(null);

export const MessageProvider = ({ children }) => {
    const [messageApi, contextHolder] = message.useMessage();

    const showMessage = (type, content, duration = 3) => {
        messageApi[type](content, duration);
    };

    return (
        <MessageContext.Provider value={{ showMessage }}>
            {contextHolder}
            {children}
        </MessageContext.Provider>
    );
};

export const useMessage = () => {
    const context = useContext(MessageContext);
    if (!context) {
        throw new Error('useMessage must be used within MessageProvider');
    }
    return context;
};

