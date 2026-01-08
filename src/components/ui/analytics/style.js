// Styled components for Analytics Card - Redesigned for modern Look
import styled from 'styled-components';
import { Card } from 'antd';
import { theme } from '@theme/theme';

const defaultTheme = theme;

export const AnalyticsCardWrapper = styled(Card)`
    background: #ffffff !important;
    border-radius: 12px !important;
    border: none !important;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03), 0 1px 2px rgba(0, 0, 0, 0.02) !important;
    transition: all 0.3s ease;
    cursor: pointer;
    overflow: hidden;

    &:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 24px rgba(0, 0, 0, 0.06) !important;
    }

    .ant-card-body {
        padding: 24px !important;
    }
`;

export const AnalyticsCardContent = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
`;

export const AnalyticsCardHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
`;

export const AnalyticsCardTitle = styled.div`
    font-size: 14px;
    font-weight: 500;
    color: #4B5563;
    font-family: "Montserrat Alternates", sans-serif;
`;

export const AnalyticsCardIcon = styled.div`
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: ${({ $bgColor }) => $bgColor || '#F3F4F6'};
    color: ${({ $color }) => $color || '#6B7280'};
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
`;

export const AnalyticsCardValueContainer = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
`;

export const AnalyticsCardValue = styled.div`
    font-size: 32px;
    font-weight: 700;
    color: #111827;
    font-family: "Montserrat Alternates", sans-serif;
`;

export const StatusBadge = styled.div`
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    background: ${({ $type }) => $type === 'error' ? '#FEE2E2' : '#E0E7FF'};
    color: ${({ $type }) => $type === 'error' ? '#DC2626' : '#4F46E5'};
    height: fit-content;
`;

export const AnalyticsCardFooter = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 4px;
`;

export const TrendValue = styled.div`
    display: flex;
    items-center: center;
    gap: 4px;
    font-size: 13px;
    font-weight: 600;
    color: ${({ $isPositive }) => $isPositive ? '#059669' : '#DC2626'};
`;

export const TrendText = styled.div`
    font-size: 13px;
    color: #9CA3AF;
`;
