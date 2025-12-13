// Styled components for Dashboard page

import styled from 'styled-components';
import { theme, responsive } from '@theme/theme';

const defaultTheme = theme;

export const DashboardContainer = styled.div`
    width: 100%;
    height: 100%;
    max-width: 100%;
    background-color: ${({ theme: t }) => (t?.colors?.background?.light || defaultTheme.colors.background.light)};
    min-height: 100vh;
    box-sizing: border-box;
    position: relative;
    padding-top: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.lg || defaultTheme.breakpoints.lg}) {
        padding: ${({ theme: t }) => (t?.spacing?.xl || defaultTheme.spacing.xl)} ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)} ${({ theme: t }) => (t?.spacing?.xl || defaultTheme.spacing.xl)} ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        padding: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)} ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)} ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }
`;

export const KPICardsGrid = styled.div`
    display: grid;
    grid-template-columns: ${({ $columns }) => $columns ? `repeat(${$columns}, 1fr)` : 'repeat(6, 1fr)'};
    grid-template-rows: ${({ $rows }) => $rows ? `repeat(${$rows}, auto)` : 'auto'};
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    width: 100%;
    margin-bottom: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    
    @media (max-width: ${defaultTheme.breakpoints.xl}) {
        grid-template-columns: repeat(2, 1fr) !important;
    }
    
    & > * {
        height: auto;
        min-height: 0;
        overflow: hidden;
    }

    ${({ $columns }) => !$columns && `
        @media (max-width: ${defaultTheme.breakpoints.lg}) {
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: auto;
            height: auto;
            gap: ${defaultTheme.spacing.sm};
            
            & > * {
                height: auto;
            }
        }

        @media (max-width: ${defaultTheme.breakpoints.sm}) {
            grid-template-columns: repeat(2, 1fr);
            gap: ${defaultTheme.spacing.sm};
            margin-bottom: ${defaultTheme.spacing.md};
        }

        @media (max-width: ${defaultTheme.breakpoints.xs}) {
            grid-template-columns: repeat(2, 1fr);
            gap: ${defaultTheme.spacing.xs};
            margin-bottom: ${defaultTheme.spacing.sm};
        }
    `}

    ${({ $columns }) => $columns && `
        @media (max-width: ${defaultTheme.breakpoints.lg}) {
            grid-template-columns: repeat(2, 1fr);
            grid-template-rows: auto;
            height: auto;
            gap: ${defaultTheme.spacing.sm};
            
            & > * {
                height: auto;
            }
        }

        @media (max-width: ${defaultTheme.breakpoints.sm}) {
            grid-template-columns: repeat(2, 1fr);
            gap: ${defaultTheme.spacing.sm};
            margin-bottom: ${defaultTheme.spacing.md};
        }

        @media (max-width: ${defaultTheme.breakpoints.xs}) {
            grid-template-columns: repeat(1, 1fr) !important;
            gap: ${defaultTheme.spacing.xs};
            margin-bottom: ${defaultTheme.spacing.sm};
        }
    `}
`;

export const FirstRowContainer = styled.div`
    display: grid;
    grid-template-columns: 62% 36%;
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    margin-bottom: ${({ theme: t }) => (t?.spacing?.xl || defaultTheme.spacing.xl)};
    align-items: start;
    justify-content: center;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.lg || defaultTheme.breakpoints.lg}) {
        grid-template-columns: 1fr;
        gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
        margin-bottom: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
        margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }
`;

export const LeftColumn = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    width: 100%;
    min-width: 0;
    overflow: hidden;

    @media (max-width: 768px) {
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }

    @media (max-width: 480px) {
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }
`;

export const ChartsColumn = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    width: 100%;
    max-width: 100%;
    min-width: 0;
    height: 100%;
    box-sizing: border-box;
    overflow: visible !important;

    & > *:nth-child(1) {
        height: auto;
        min-height: auto;
        overflow: visible !important;
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.lg || defaultTheme.breakpoints.lg}) {
        width: 100%;
        max-width: 100%;
        gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
        
        & > *:nth-child(1) {
            height: auto;
            min-height: auto;
        }
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }
`;

export const ChartCard = styled.div`
    background: ${({ $dark, theme: t }) => {
        if ($dark) return 'rgba(41, 41, 41, 1)';
        return t?.colors?.background?.default || defaultTheme.colors.background.default;
    }};
    border-radius: ${({ theme: t }) => `calc(${t?.borderRadius?.xl || defaultTheme.borderRadius.xl} * 2.5)`};
    border: none;
    box-shadow: none;
    padding: ${({ theme: t }) => (t?.padding?.card || defaultTheme.padding.card)};
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    transition: box-shadow 0.2s ease;

    &:hover {
        box-shadow: ${({ $dark, theme: t }) => {
            if ($dark) return 'none';
            return '0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.06)';
        }};
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.lg || defaultTheme.breakpoints.lg}) {
        padding: ${({ theme: t }) => (t?.padding?.cardTablet || defaultTheme.padding.cardTablet)};
        border-radius: calc(${({ theme: t }) => (t?.borderRadius?.xl || defaultTheme.borderRadius.xl)} + ${({ theme: t }) => (t?.borderRadius?.lg || defaultTheme.borderRadius.lg)});
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        padding: ${({ theme: t }) => (t?.padding?.cardTablet || defaultTheme.padding.cardTablet)};
        border-radius: calc(${({ theme: t }) => (t?.borderRadius?.xl || defaultTheme.borderRadius.xl)} + ${({ theme: t }) => (t?.borderRadius?.lg || defaultTheme.borderRadius.lg)});
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        padding: ${({ theme: t }) => (t?.padding?.cardMobile || defaultTheme.padding.cardMobile)};
        border-radius: calc(${({ theme: t }) => (t?.borderRadius?.xl || defaultTheme.borderRadius.xl)} * 1.5);
    }
`;

export const ChartCardTitle = styled.div`
    font-size: ${({ theme: t }) => (t?.responsive?.fontSize?.title?.default || responsive.fontSize.title.default)};
    font-weight: 600;
    color: ${({ $dark, theme: t }) => {
        if ($dark) return t?.colors?.background?.default || defaultTheme.colors.background.default;
        return t?.colors?.text?.primary || defaultTheme.colors.text.primary;
    }};
    font-family: "Montserrat Alternates", sans-serif;
    margin: 0;
    margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.lg || defaultTheme.breakpoints.lg}) {
        font-size: ${({ theme: t }) => (t?.responsive?.fontSize?.title?.tablet || responsive.fontSize.title.tablet)};
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        font-size: ${({ theme: t }) => (t?.responsive?.fontSize?.title?.mobile || responsive.fontSize.title.mobile)};
    }
`;

// Staff and Doctors page styles
export const StaffContainer = styled.div`
    width: 100%;
    min-height: calc(100vh - 72px);
    padding: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    box-sizing: border-box;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.md || defaultTheme.breakpoints.md}) {
        padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        padding: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }
`;

export const DoctorsContainer = styled(StaffContainer)``;

export const StaffHeader = styled.div`
    display: flex;
    justify-content: flex-end;
    align-items: center;
    margin-bottom: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        justify-content: stretch;
        align-items: stretch;
        margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }
`;

export const DoctorsHeader = styled(StaffHeader)``;

export const StaffTitle = styled.h1`
    font-size: ${({ theme: t }) => (t?.responsive?.fontSize?.title?.default || responsive.fontSize.title.default)};
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    font-family: "Montserrat Alternates", sans-serif;
    margin: 0;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.lg || defaultTheme.breakpoints.lg}) {
        font-size: ${({ theme: t }) => (t?.responsive?.fontSize?.title?.tablet || responsive.fontSize.title.tablet)};
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        font-size: ${({ theme: t }) => (t?.responsive?.fontSize?.title?.mobile || responsive.fontSize.title.mobile)};
    }
`;

export const DoctorsTitle = styled(StaffTitle)``;

    export const ActionBar = styled.div`
        display: flex;
        gap: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
        margin: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};

        @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
            width: 100%;
            margin: 0;
            
            button {
                flex: 1;
            }
        }
    `;

// Modal form styles
export const FormSectionDivider = styled.div`
    height: 1px;
    background: ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    margin: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)} 0 ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)} 0;
`;

export const FormSectionTitle = styled.div`
    font-size: 16px;
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    font-family: "Montserrat Alternates", sans-serif;
    margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    margin-top: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};

    &:first-child {
        margin-top: 0;
    }
`;

export const FormFieldsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        grid-template-columns: 1fr;
        gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    }
`;

export const FormFullWidthField = styled.div`
    grid-column: 1 / -1;
`;



