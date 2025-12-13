/**
 * GlassPanel Component - Glass effect panel with backdrop blur
 * @param {ReactNode} children - Content to display
 * @param {string} maxWidth - Maximum width (default: '450px')
 * @param {string} padding - Padding (default: '40px 32px 32px')
 * @param {string} borderRadius - Border radius (default: '24px')
 * @param {Object} props - Additional props passed to the panel
 */

import PropTypes from 'prop-types';
import styled, { keyframes } from 'styled-components';
import Container from '@components/ui/Container';
import { theme, fontFamily, responsive } from '@theme/theme';

const defaultTheme = theme;

const slideInUpWithFade = keyframes`
    from {
        transform: translateY(100%);
        opacity: 0;
    }
    50% {
        opacity: 0.3;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
`;

const StyledGlassPanel = styled(Container)`
    position: relative;
    z-index: 2;
    background: ${({ theme: t }) => {
        const bgColor = t?.colors?.background?.default || defaultTheme.colors.background.default;
        if (bgColor === '#ffffff' || bgColor === 'rgb(255, 255, 255)') {
            return 'rgba(255, 255, 255, 0.95)';
        }
        return `rgba(${parseInt(bgColor.slice(1, 3), 16)}, ${parseInt(bgColor.slice(3, 5), 16)}, ${parseInt(bgColor.slice(5, 7), 16)}, 0.95)`;
    }};
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-radius: ${({ $borderRadius, theme: t }) => $borderRadius || `calc(${t?.borderRadius?.xl || defaultTheme.borderRadius.xl} + ${t?.borderRadius?.lg || defaultTheme.borderRadius.lg})`};
    border: 1px solid ${({ theme: t }) => {
        const bgColor = t?.colors?.background?.default || defaultTheme.colors.background.default;
        if (bgColor === '#ffffff') {
            return 'rgba(255, 255, 255, 0.2)';
        }
        return 'rgba(255, 255, 255, 0.1)';
    }};
    box-shadow: 
        0 20px 25px -5px rgba(0, 0, 0, 0.4),
        0 10px 10px -5px rgba(0, 0, 0, 0.2),
        0 0 0 1px rgba(255, 255, 255, 0.1) inset;
    padding: ${({ $padding, theme: t }) => $padding || `${t?.spacing?.xl || defaultTheme.spacing.xl} ${t?.spacing?.lg || defaultTheme.spacing.lg} ${t?.spacing?.lg || defaultTheme.spacing.lg}`};
    width: 100%;
    max-width: ${({ $maxWidth }) => $maxWidth || '450px'};
    margin: 0 auto;
    font-family: ${fontFamily};
    animation: ${slideInUpWithFade} 0.9s cubic-bezier(0.16, 1, 0.3, 1);

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || theme.breakpoints.xs}) {
        background: 
            linear-gradient(
                225deg,
                ${({ theme: t }) => {
                    const logoTeal = t?.colors?.logo?.teal || theme.colors.logo.teal;
                    // Convert hex to rgba with 12% opacity for contrasting gradient
                    const r = parseInt(logoTeal.slice(1, 3), 16);
                    const g = parseInt(logoTeal.slice(3, 5), 16);
                    const b = parseInt(logoTeal.slice(5, 7), 16);
                    return `rgba(${r}, ${g}, ${b}, 0.12)`;
                }} 0%,
                ${({ theme: t }) => t?.colors?.background?.default || theme.colors.background.default} 35%,
                ${({ theme: t }) => t?.colors?.background?.default || theme.colors.background.default} 65%,
                ${({ theme: t }) => {
                    const logoOrange = t?.colors?.logo?.orange || theme.colors.logo.orange;
                    // Convert hex to rgba with 12% opacity for contrasting gradient
                    const r = parseInt(logoOrange.slice(1, 3), 16);
                    const g = parseInt(logoOrange.slice(3, 5), 16);
                    const b = parseInt(logoOrange.slice(5, 7), 16);
                    return `rgba(${r}, ${g}, ${b}, 0.12)`;
                }} 100%
            );
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        border-radius: 0;
        border: none;
        box-shadow: none;
        padding: ${({ $mobilePadding, theme: t }) => $mobilePadding || `${t?.spacing?.lg || defaultTheme.spacing.lg} ${t?.spacing?.lg || defaultTheme.spacing.lg} ${t?.spacing?.lg || defaultTheme.spacing.lg}`};
        max-width: 100%;
        width: 100%;
        margin: 0;
        min-height: 100vh;
    }

    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.xs || defaultTheme.breakpoints.xs) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        padding: ${({ $mobilePadding, theme: t }) => $mobilePadding || `${t?.spacing?.lg || defaultTheme.spacing.lg} ${t?.spacing?.lg || defaultTheme.spacing.lg} ${t?.spacing?.lg || defaultTheme.spacing.lg}`};
        max-width: 90%;
        border-radius: ${({ $mobileBorderRadius, theme: t }) => $mobileBorderRadius || `calc(${t?.borderRadius?.xl || defaultTheme.borderRadius.xl} + ${t?.borderRadius?.md || defaultTheme.borderRadius.md})`};
    }
`;

const GlassPanel = ({ children, maxWidth, padding, borderRadius, mobilePadding, mobileBorderRadius, ...props }) => {
    return (
        <StyledGlassPanel
            $maxWidth={maxWidth}
            $padding={padding}
            $borderRadius={borderRadius}
            $mobilePadding={mobilePadding}
            $mobileBorderRadius={mobileBorderRadius}
            {...props}
        >
            {children}
        </StyledGlassPanel>
    );
};

GlassPanel.propTypes = {
    children: PropTypes.node.isRequired,
    maxWidth: PropTypes.string,
    padding: PropTypes.string,
    borderRadius: PropTypes.string,
    mobilePadding: PropTypes.string,
    mobileBorderRadius: PropTypes.string,
};

export default GlassPanel;

