// Theme tokens and shared styling configuration

export const theme = {
    colors: {
        primary: '#1e40af', // Dark blue for hospital theme
        primaryDark: '#1e3a8a',
        primaryLight: '#3b82f6',
        secondary: '#1890ff',
        success: '#52c41a',
        warning: '#faad14',
        error: '#ff4d4f',
        info: '#1890ff',
        // Logo colors
        logo: {
            teal: '#14b8a6', // Teal color from logo
            orange: '#f97316', // Orange color from logo
            tealLight: '#5eead4', // Light teal variant
            orangeLight: '#fb923c', // Light orange variant
        },
        text: {
            primary: '#1e293b',
            secondary: '#64748b',
            disabled: '#bfbfbf',
        },
        background: {
            default: '#ffffff',
            paper: '#fafafa',
            light: '#f8fafc',
        },
        border: '#e2e8f0',
    },
    spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        xxl: '48px',
    },
    padding: {
        card: '20px',
        cardMobile: '16px',
        cardTablet: '18px',
    },
    borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
    },
    breakpoints: {
        xs: '480px',
        sm: '768px',
        md: '992px',
        lg: '1200px',
        xl: '1600px',
    },
};

// Responsive constants for easy management
export const responsive = {
    padding: {
        card: {
            default: theme.padding.card,
            tablet: theme.padding.cardTablet,
            mobile: theme.padding.cardMobile,
        },
    },
    fontSize: {
        title: {
            default: '24px',
            tablet: '20px',
            mobile: '18px',
        },
        body: {
            default: '16px',
            tablet: '14px',
            mobile: '13px',
        },
        small: {
            default: '14px',
            tablet: '12px',
            mobile: '11px',
        },
    },
    spacing: {
        section: {
            default: theme.spacing.xl,
            tablet: theme.spacing.lg,
            mobile: theme.spacing.md,
        },
        element: {
            default: theme.spacing.lg,
            tablet: theme.spacing.md,
            mobile: theme.spacing.sm,
        },
    },
};

// Ant Design theme configuration
export const antdTheme = {
    token: {
        colorPrimary: theme.colors.primary,
        borderRadius: 8,
        fontFamily: '"Montserrat Alternates", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
};

// Font family for styled components
export const fontFamily = '"Montserrat Alternates", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

