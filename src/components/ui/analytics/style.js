// Styled components for Analytics Card

import styled from 'styled-components';
import { Card } from 'antd';
import { theme, responsive } from '@theme/theme';

const defaultTheme = theme;

export const AnalyticsCardWrapper = styled(Card)`
    background: ${({ theme: t }) => {
        const isDark = t?.colors?.background?.default === '#141414';
        return isDark ? '#292929' : '#ffffff';
    }} !important;
    border-radius: ${({ theme: t }) => (t?.borderRadius?.xl || defaultTheme.borderRadius.xl)};
    border: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)} !important;
    box-shadow: ${({ theme: t }) => {
        const isDark = t?.colors?.background?.default === '#141414';
        if (isDark) return 'none';
        return '0 2px 8px rgba(0, 0, 0, 0.08), 0 1px 4px rgba(0, 0, 0, 0.04)';
    }} !important;
    min-height: 0;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    margin: 0;
    display: flex;
    flex-direction: column;
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    cursor: default;
    overflow: hidden;

    * {
        user-select: none;
        -webkit-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
        cursor: default;
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.md || defaultTheme.breakpoints.md}) {
        border-radius: ${({ theme: t }) => (t?.borderRadius?.lg || defaultTheme.borderRadius.lg)};
        grid-column: span 1;
        box-shadow: ${({ theme: t }) => {
            const isDark = t?.colors?.background?.default === '#141414';
            if (isDark) return 'none';
            return '0 2px 6px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04)';
        }} !important;
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)};
        box-shadow: ${({ theme: t }) => {
            const isDark = t?.colors?.background?.default === '#141414';
            if (isDark) return 'none';
            return '0 1px 4px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03)';
        }} !important;
    }

    &:hover {
        box-shadow: ${({ theme: t }) => {
            const isDark = t?.colors?.background?.default === '#141414';
            if (isDark) return 'none';
            return '0 8px 16px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.08)';
        }} !important;
        transform: translateY(-2px);
        border-color: ${({ theme: t }) => {
            const isDark = t?.colors?.background?.default === '#141414';
            if (isDark) return 'rgba(255, 255, 255, 0.1)';
            return t?.colors?.border || defaultTheme.colors.border;
        }} !important;

        @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
            transform: translateY(-1px);
            box-shadow: ${({ theme: t }) => {
                const isDark = t?.colors?.background?.default === '#141414';
                if (isDark) return 'none';
                return '0 4px 12px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)';
            }} !important;
        }
    }

    .ant-card-body {
        padding: ${({ theme: t }) => (t?.padding?.card || defaultTheme.padding.card)};
        min-height: 0;
        display: flex;
        flex-direction: column;

        @media (max-width: 1024px) {
            padding: ${({ theme: t }) => (t?.padding?.cardTablet || defaultTheme.padding.cardTablet)};
        }

        @media (max-width: 768px) {
            padding: ${({ theme: t }) => (t?.padding?.cardTablet || defaultTheme.padding.cardTablet)};
        }

        @media (max-width: 480px) {
            padding: ${({ theme: t }) => (t?.padding?.cardMobile || defaultTheme.padding.cardMobile)};
        }
    }
`;

export const AnalyticsCardContent = styled.div`
    display: flex;
    flex-direction: column;
    min-height: 0;
    gap: 0;
    padding: 0;
    height: 100%;
`;

export const AnalyticsCardHeader = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
    margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
`;

export const AnalyticsCardBottomRow = styled.div`
    display: grid;
    grid-template-columns: 60% 40%;
    align-items: stretch;
    min-height: 0;
    margin-top: auto;
    gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        grid-template-columns: 1fr;
        gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }
`;

export const AnalyticsCardLeft = styled.div`
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: flex-start;
    min-width: 0;
    flex: 1;
    min-height: 120px;
    position: relative;
    gap: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};

    @media (max-width: 1024px) {
        min-height: 90px;
    }

    @media (max-width: 768px) {
        min-height: 100px;
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        min-height: auto;
        justify-content: flex-start;
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }

    @media (max-width: 480px) {
        min-height: auto;
    }
`;

export const AnalyticsCardIcon = styled.div`
    width: 43px;
    height: 43px;
    border-radius: 50%;
    background: ${({ theme: t }) => {
        const isDark = t?.colors?.background?.default === '#141414';
        return isDark ? '#2C2C2C' : '#F5F5F5';
    }};
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    padding: 9.5px;

    span {
        font-size: 24px;
    }

    @media (max-width: 1024px) {
        width: 36px;
        height: 36px;
        padding: 8px;

        span {
            font-size: 20px;
        }
    }

    @media (max-width: 768px) {
        width: 36px;
        height: 36px;
        padding: 8px;

        span {
            font-size: 20px;
        }
    }

    @media (max-width: 480px) {
        width: 32px;
        height: 32px;
        padding: 7px;

        span {
            font-size: 18px;
        }
    }
`;

export const AnalyticsCardTitle = styled.div`
    font-size: 16px;
    line-height: 1.5;
    color: ${({ theme: t }) => {
        const isDark = t?.colors?.background?.default === '#141414';
        return isDark ? '#ffffff' : '#666666';
    }};
    font-weight: 400;
    font-family: "Montserrat Alternates", sans-serif;

    @media (max-width: 1024px) {
        font-size: 13px;
    }

    @media (max-width: 768px) {
        font-size: 14px;
    }

    @media (max-width: 480px) {
        font-size: 12px;
    }
`;

export const AnalyticsCardValue = styled.div`
    font-size: 51px;
    line-height: 1.1;
    font-weight: 600;
    color: ${({ theme: t }) => {
        const isDark = t?.colors?.background?.default === '#141414';
        return isDark ? '#ffffff' : '#292929';
    }};
    font-family: "Montserrat Alternates", sans-serif;
    letter-spacing: -1px;

    @media (max-width: 1024px) {
        font-size: 36px;
        letter-spacing: -0.5px;
    }

    @media (max-width: 768px) {
        font-size: 36px;
        letter-spacing: -0.5px;
    }

    @media (max-width: 480px) {
        font-size: 28px;
        letter-spacing: 0;
    }
`;

export const AnalyticsCardChange = styled.div`
    font-size: 14px;
    line-height: 1.5;
    color: ${({ $positive, $negative, theme: t }) => {
        if ($positive) return '#34C759';
        if ($negative) return '#FF383C';
        const isDark = t?.colors?.background?.default === '#141414';
        return isDark ? '#8A98A7' : '#666666';
    }};
    margin-bottom: 0;
    margin-top: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
    font-weight: 400;
    font-family: "Montserrat Alternates", sans-serif;
    display: flex;
    align-items: center;
    gap: 5px;
    position: relative;

    @media (min-width: ${({ theme: t }) => t?.breakpoints?.sm ? `calc(${t?.breakpoints?.sm} + 1px)` : '769px'}) {
        position: absolute;
        bottom: 0;
        left: 0;
        margin-top: 0;
    }

    .anticon {
        font-size: 12px;
        color: inherit;
    }

    @media (max-width: 1024px) {
        font-size: 11px;
        gap: 4px;

        .anticon {
            font-size: 9px;
        }
    }

    @media (max-width: 768px) {
        font-size: 12px;

        .anticon {
            font-size: 10px;
        }
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        position: relative;
        margin-top: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
    }

    @media (max-width: 480px) {
        font-size: 11px;
        gap: 4px;

        .anticon {
            font-size: 9px;
        }
    }
`;

export const AnalyticsCardChart = styled.div`
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    height: 100%;
    width: 100%;
    min-width: 0;
    overflow: visible;
    padding-right: 20px;
    position: relative;

    @media (max-width: 1024px) {
        padding-right: 12px;
    }

    @media (max-width: 768px) {
        padding-right: 20px;
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        height: 100px;
        min-height: 100px;
        padding-right: 16px;
        padding-left: 0;
        justify-content: center;
    }

    @media (max-width: 480px) {
        padding-right: 16px;
        height: 90px;
        min-height: 90px;
    }
`;

export const MiniBarChart = styled.div`
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    height: 100%;
    width: 100%;
    gap: 12px;

    @media (max-width: 1024px) {
        gap: 8px;
    }

    @media (max-width: 768px) {
        gap: 10px;
    }

    @media (max-width: 480px) {
        gap: 8px;
    }
`;

export const MiniBarContainer = styled.div`
    position: relative;
    width: 14px;
    height: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    flex-shrink: 0;

    @media (max-width: 1024px) {
        width: 10px;
    }

    @media (max-width: 768px) {
        width: 12px;
    }

    @media (max-width: 480px) {
        width: 10px;
    }
`;

export const MiniBar = styled.div`
    position: relative;
    width: 14px;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 0;

    @media (max-width: 1024px) {
        width: 10px;
    }

    @media (max-width: 768px) {
        width: 12px;
    }

    @media (max-width: 480px) {
        width: 10px;
    }
`;

export const MiniBarGrey = styled.div`
    width: 100%;
    height: ${({ $greyPercentage }) => {
        const greyPercentage = $greyPercentage !== undefined ? Math.min(Math.max($greyPercentage, 0), 100) : 100;
        return `${greyPercentage}%`;
    }};
    background: #e9edf7;
    flex-shrink: 0;
    min-height: 0;
    border-radius: 50px;
    position: absolute;
    top: ${({ $greyPercentage }) => {
        const greyPercentage = $greyPercentage !== undefined ? Math.min(Math.max($greyPercentage, 0), 100) : 100;
        return `${100 - greyPercentage}%`;
    }};
    left: 0;
    right: 0;
`;

export const MiniBarRed = styled.div`
    width: 100%;
    height: ${({ $redPercentage }) => {
        const redPercentage = Math.min(Math.max($redPercentage, 0), 100);
        return `${redPercentage}%`;
    }};
    background: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
    flex-shrink: 0;
    min-height: ${({ $redPercentage }) => {
        const redPercentage = Math.min(Math.max($redPercentage, 0), 100);
        return redPercentage > 0 ? '14px' : '0';
    }};
    border-radius: 50px;
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 1;
    transform: scaleY(0);
    transform-origin: bottom;
    animation: growUp 0.8s ease-out forwards;

    @keyframes growUp {
        to {
            transform: scaleY(1);
        }
    }

    @media (max-width: 1024px) {
        min-height: ${({ $redPercentage }) => {
        const redPercentage = Math.min(Math.max($redPercentage, 0), 100);
        return redPercentage > 0 ? '10px' : '0';
    }};
    }

    @media (max-width: 768px) {
        min-height: ${({ $redPercentage }) => {
        const redPercentage = Math.min(Math.max($redPercentage, 0), 100);
        return redPercentage > 0 ? '12px' : '0';
    }};
    }

    @media (max-width: 480px) {
        min-height: ${({ $redPercentage }) => {
        const redPercentage = Math.min(Math.max($redPercentage, 0), 100);
        return redPercentage > 0 ? '10px' : '0';
    }};
    }
`;

// Line Graph Styles
export const ColoredTrendLine = styled.div`
    width: 100%;
    height: 2px;
    background-color: ${({ $color = '#FFD700' }) => $color};
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    transform: translateY(-50%) rotate(${({ $angle = 0 }) => $angle}deg);
    transform-origin: center center;
    border-radius: 1px;
    z-index: 1;
`;

export const MiniLineChart = styled.div`
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    height: 100%;
    width: 100%;
    position: relative;
    padding-right: 20px;
    min-height: 84px;
    overflow: visible;

    > div {
        width: 100% !important;
        height: 84px !important;
        min-width: 0;
        flex: 1;
    }

    /* Apply shadow only to the line path, not the entire graph */
    svg g[class*="line"] path,
    svg path[stroke]:not([fill]) {
        filter: drop-shadow(0px 2px 4px rgba(0, 0, 0, 0.1));
    }
    
    /* Remove shadow from area/gradient */
    svg path[fill] {
        filter: none;
    }

    @media (max-width: 1024px) {
        padding-right: 12px;
        min-height: 84px;

        > div {
            height: 84px !important;
        }
    }

    @media (max-width: 768px) {
        padding-right: 20px;
        min-height: 84px;

        > div {
            height: 84px !important;
        }
    }

    @media (max-width: 480px) {
        padding-right: 16px;
        min-height: 84px;

        > div {
            height: 84px !important;
        }
    }
`;

export const LineChartLabel = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    font-weight: 600;
    color: ${({ $isPositive }) => $isPositive ? '#34C759' : '#FF383C'};
    font-family: "Montserrat Alternates", sans-serif;
    white-space: nowrap;
    pointer-events: none;
    z-index: 10;
    position: absolute;
    top: 5px;
    left: 50%;
    transform: translateX(-50%);

    .anticon {
        font-size: 10px;
        color: inherit;
    }

    @media (max-width: 1024px) {
        font-size: 11px;
        gap: 3px;

        .anticon {
            font-size: 9px;
        }
    }
`;

// Line Graph Layout Styles
export const LineGraphLayout = styled.div`
    display: grid;
    grid-template-columns: 1fr 1.5fr;
    gap: 20px;
    align-items: center;
    width: 100%;

    @media (min-width: 1024px) and (max-width: 1440px) {
        grid-template-columns: 1fr 2fr;
        gap: 24px;
    }

    @media (max-width: 768px) {
        grid-template-columns: 1fr;
        gap: 16px;
    }
`;

export const LineGraphLeft = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    flex: 1;
`;

export const LineGraphRight = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    position: relative;
    min-width: 0;
    flex: 1.5;
    
    @media (min-width: 1024px) and (max-width: 1440px) {
        flex: 2;
    }
`;

export const LineGraphContainer = styled.div`
    position: relative;
    width: 100%;
    height: 84px;
    display: flex;
    align-items: center;
    justify-content: flex-end;

    @media (max-width: 1024px) {
        height: 84px;
    }

    @media (max-width: 768px) {
        height: 84px;
    }

    @media (max-width: 480px) {
        height: 84px;
    }
`;

export const LineGraphStatusBadge = styled.div`
    display: inline-flex;
    align-items: center;
    padding: 6px 10px;
    border-radius: 40px;
    font-size: 10px;
    font-weight: 600;
    font-family: "Montserrat Alternates", sans-serif;
    background-color: #FFE5B4;
    color: #747474;
    white-space: nowrap;

    @media (max-width: 1024px) {
        padding: 5px 8px;
        font-size: 9px;
    }

    @media (max-width: 768px) {
        padding: 5px 8px;
        font-size: 9px;
    }

    @media (max-width: 480px) {
        padding: 4px 6px;
        font-size: 8px;
    }
`;

