// Styled components for authentication pages - Only page-specific styles

import styled from 'styled-components';
import { theme, fontFamily } from '@theme/theme';
import { slideInRight, fadeIn } from '@theme/animations';
import { keyframes } from 'styled-components';

const defaultTheme = theme;

export const Logo = styled.img`
    width: 300px;
    height: auto;
    max-width: 100%;
    object-fit: contain;
    display: block;
    margin: 0 auto;
    filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.4));
    
    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        width: 220px;
    }

    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.xs || defaultTheme.breakpoints.xs) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        width: 250px;
    }
`;

export const WelcomeText = styled.p`
    color: ${({ theme: t }) => t?.colors?.text?.secondary || defaultTheme.colors.text.secondary};
    font-size: 16px;
    text-align: center;
    margin: 0 0 20px 0;
    font-weight: 400;
    font-family: ${fontFamily};
    width: 100%;
`;

const slideInRightWithFade = keyframes`
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    50% {
        opacity: 0.3;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
`;

export const TopBannerWrapper = styled.div`
    position: fixed;
    top: ${({ theme: t }) => t?.spacing?.lg || defaultTheme.spacing.lg};
    right: ${({ theme: t }) => t?.spacing?.lg || defaultTheme.spacing.lg};
    z-index: 1000;
    pointer-events: auto;
    animation: ${slideInRightWithFade} 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.9s both;
    font-family: ${fontFamily};
    font-size: 13px;
    font-weight: 500;
    color: ${({ theme: t }) => t?.colors?.text?.primary || defaultTheme.colors.text.primary};
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        display: none;
    }

    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.xs || defaultTheme.breakpoints.xs) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        font-size: 12px;
        top: ${({ theme: t }) => t?.spacing?.md || defaultTheme.spacing.md};
        right: ${({ theme: t }) => t?.spacing?.md || defaultTheme.spacing.md};
    }
`;

export const ConflictContainer = styled.div`
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: ${({ theme: t }) => t?.spacing?.lg || defaultTheme.spacing.lg};
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

export const ConflictCard = styled.div`
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: ${({ theme: t }) => t?.borderRadius?.xl || defaultTheme.borderRadius.xl};
    padding: ${({ theme: t }) => t?.spacing?.xxl || defaultTheme.spacing.xxl};
    max-width: 500px;
    width: 100%;
    text-align: center;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
`;

export const ConflictIcon = styled.div`
    font-size: 64px;
    margin-bottom: ${({ theme: t }) => t?.spacing?.lg || defaultTheme.spacing.lg};
`;

export const ConflictTitle = styled.h1`
    font-size: 28px;
    font-weight: 700;
    color: #333;
    margin-bottom: ${({ theme: t }) => t?.spacing?.md || defaultTheme.spacing.md};
    font-family: ${fontFamily};
`;

export const ConflictMessage = styled.p`
    font-size: 16px;
    color: #666;
    line-height: 1.6;
    margin-bottom: ${({ theme: t }) => t?.spacing?.xl || defaultTheme.spacing.xl};
    font-family: ${fontFamily};
`;

export const ConflictActions = styled.div`
    display: flex;
    gap: ${({ theme: t }) => t?.spacing?.md || defaultTheme.spacing.md};
    justify-content: center;
    flex-wrap: wrap;
`;
