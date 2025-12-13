// Styled components for Donut Chart

import styled from 'styled-components';
import { theme } from '@theme/theme';

const defaultTheme = theme;

export const DonutChartContainer = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: ${({ $dark, theme: t }) => $dark ? '24px' : (t?.spacing?.lg || defaultTheme.spacing.lg)};
    padding: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)} 0;
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 250px;
    margin-top: ${({ $dark }) => $dark ? '14px' : '0'};
    overflow: visible !important;

    @media (max-width: 1024px) {
        gap: ${({ $dark, theme: t }) => $dark ? '20px' : (t?.spacing?.md || defaultTheme.spacing.md)};
        min-height: 220px;
    }

    @media (max-width: 768px) {
        gap: ${({ $dark, theme: t }) => $dark ? '16px' : (t?.spacing?.sm || defaultTheme.spacing.sm)};
        min-height: 180px;
    }

    @media (max-width: 480px) {
        flex-direction: column;
        align-items: center;
        gap: ${({ $dark, theme: t }) => $dark ? '12px' : (t?.spacing?.sm || defaultTheme.spacing.sm)};
        min-height: 150px;
    }
`;

export const DonutChartWrapper = styled.div`
    position: relative;
    width: 260px;
    height: 260px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    overflow: visible !important;
    z-index: 1;
    
    @media (max-width: 1024px) {
        width: 220px;
        height: 220px;
    }

    @media (max-width: 768px) {
        width: 180px;
        height: 180px;
    }

    @media (max-width: 480px) {
        width: 150px;
        height: 150px;
    }
    
    svg {
        overflow: visible !important;
    }
    
    * {
        overflow: visible !important;
    }
`;

export const DonutChartLabel = styled.div`
    font-family: "Montserrat Alternates", sans-serif;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 10;
    text-align: center;
    pointer-events: none;
    line-height: 1.3;
    opacity: 0;
    animation: fadeIn 0.5s ease-out 1.2s forwards;
    
    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }
    
    div:first-child {
        display: block;
        font-size: 14px;
        font-weight: 500;
        color: ${({ $dark }) => $dark ? '#FFFFFF' : '#ffffff'};
        margin-bottom: 4px;

        @media (max-width: 1024px) {
            font-size: 13px;
        }

        @media (max-width: 768px) {
            font-size: 12px;
        }

        @media (max-width: 480px) {
            font-size: 11px;
        }
    }
    
    div:last-child {
        display: block;
        font-size: 24px;
        font-weight: 700;
        color: ${({ $dark }) => $dark ? '#FFFFFF' : '#ffffff'};

        @media (max-width: 1024px) {
            font-size: 20px;
        }

        @media (max-width: 768px) {
            font-size: 18px;
        }

        @media (max-width: 480px) {
            font-size: 16px;
        }
    }
`;

export const DonutChartLegend = styled.div`
    display: flex;
    flex-direction: column;
    flex: 1;
    justify-content: center;
    padding: 40px 24px;
    align-items: flex-end;

    @media (max-width: 1024px) {
        padding: 30px 20px;
    }

    @media (max-width: 768px) {
        padding: 24px 16px;
    }

    @media (max-width: 480px) {
        align-items: center;
        padding: 16px 0;
        width: 100%;
    }
`;

export const DonutChartLegendItem = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
    max-width: 210px;

    @media (max-width: 768px) {
        max-width: 100%;
    }
`;

export const DonutChartLegendTopRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    gap: 60px;
`;

export const DonutChartLegendLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 0;
`;

export const DonutChartLegendBar = styled.div`
    width: 4px;
    height: 14px;
    background: ${({ $color }) => $color};
    border-radius: 2px;
    flex-shrink: 0;
`;

export const DonutChartLegendLabel = styled.div`
    font-size: 16px;
    font-weight: 600;
    color: ${({ $dark }) => $dark ? '#FFFFFF' : '#FFFFFF'};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: "Montserrat Alternates", sans-serif;
`;

export const DonutChartLegendValue = styled.div`
    font-size: 18px;
    font-weight: 500;
    color: ${({ $dark }) => $dark ? '#FFFFFF' : '#FFFFFF'};
    font-family: "Montserrat Alternates", sans-serif;
`;

export const DonutChartLegendPercentage = styled.div`
    font-size: 14px;
    font-weight: 400;
    color: #FFFFFF;
    background: #393939;
    padding: 2px 8px;
    border-radius: 5px;
    white-space: nowrap;
    flex-shrink: 0;
    font-family: "Montserrat Alternates", sans-serif;
`;




