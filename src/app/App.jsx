// Main App component with all providers and router

import { ConfigProvider } from 'antd';
import { App as AntdApp } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { MessageProvider } from '@context/MessageProvider';
import { NotificationProvider } from '@context/NotificationProvider';
import { AlertProvider } from '@context/AlertProvider';
import { AuthProvider } from '@context/AuthProvider';
import { AbilityProvider } from '@ability/AbilityProvider';
import { useThemeStore } from '@stores/theme.store';
import { useUIStore } from '@stores/ui.store';
import Boundary from './Boundary';
import { router } from '@routes';
import { theme, antdTheme, responsive } from '@theme/theme';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 5 * 60 * 1000, // 5 minutes
            gcTime: 5 * 60 * 1000, // 5 minutes
        },
        mutations: {
            gcTime: 5 * 60 * 1000, // 5 minutes cache
        },
    },
});

const AppContent = () => {
    const primaryColor = useThemeStore((state) => state.primaryColor);
    const layoutStyle = useUIStore((state) => state.layoutStyle);

    // Calculate spacing based on layout style
    const getSpacing = () => {
        switch (layoutStyle) {
            case 'compact':
                return {
                    xs: '2px',
                    sm: '4px',
                    md: '8px',
                    lg: '16px',
                    xl: '24px',
                    xxl: '32px',
                };
            case 'comfortable':
                return {
                    xs: '6px',
                    sm: '12px',
                    md: '20px',
                    lg: '32px',
                    xl: '40px',
                    xxl: '64px',
                };
            default: // 'default'
                return theme.spacing;
        }
    };

    const dynamicAntdTheme = {
        ...antdTheme,
        token: {
            ...antdTheme.token,
            colorPrimary: primaryColor,
        },
    };

    const dynamicTheme = {
        ...theme,
        colors: {
            ...theme.colors,
            primary: primaryColor,
        },
        spacing: getSpacing(),
        padding: theme.padding,
        responsive: responsive,
    };

    return (
        <ConfigProvider theme={dynamicAntdTheme}>
            <ThemeProvider theme={dynamicTheme}>
                <MessageProvider>
                    <NotificationProvider>
                        <AlertProvider>
                            <AuthProvider>
                                <AbilityProvider>
                                    <Boundary>
                                        <RouterProvider router={router} />
                                    </Boundary>
                                </AbilityProvider>
                            </AuthProvider>
                        </AlertProvider>
                    </NotificationProvider>
                </MessageProvider>
            </ThemeProvider>
        </ConfigProvider>
    );
};

const App = () => {
    return (
        <QueryClientProvider client={queryClient}>
            <AntdApp>
                <AppContent />
                <ReactQueryDevtools initialIsOpen={false} />
            </AntdApp>
        </QueryClientProvider>
    );
};

export default App;
