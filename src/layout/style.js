// Professional styled components for Inside layout with glassy header

import styled, { css } from 'styled-components';
import { Layout, Menu } from 'antd';
import { theme } from '@theme/theme';
import { SIDEBAR_ANIMATIONS, EASING } from '@theme/animations';

const { Content } = Layout;

const defaultTheme = theme;

const hexToRgb = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
};

const getHeaderGradient = (scrolled, themeColors) => {
    const logoTeal = themeColors?.logo?.teal || defaultTheme.colors.logo.teal;
    const logoOrange = themeColors?.logo?.orange || defaultTheme.colors.logo.orange;
    const tealRgb = hexToRgb(logoTeal);
    const orangeRgb = hexToRgb(logoOrange);
    
    if (scrolled) {
        return `linear-gradient(
            135deg,
            rgba(${tealRgb}, 0.15),
            rgba(${orangeRgb}, 0.15)
        ), rgba(255, 255, 255, 0.95)`;
    }
    return `linear-gradient(
        135deg,
        rgba(${tealRgb}, 0.08),
        rgba(${orangeRgb}, 0.08)
    ), rgba(255, 255, 255, 0.98)`;
};

const getSidebarAnimation = (animationType, collapsed) => {
    if (!animationType) return '';
    const animation = SIDEBAR_ANIMATIONS[animationType] || SIDEBAR_ANIMATIONS.slideLeft;
    const keyframe = collapsed ? animation.exit : animation.enter;
    const duration = animation.duration;

    return css`
        animation: ${keyframe} ${duration} ${EASING.cubicBezier} forwards;
    `;
};

export const InsideLayoutContainer = styled.div`
    display: flex;
    min-height: 100vh;
    background: ${({ theme: t }) => (t?.colors?.background?.default || defaultTheme.colors.background.default)};
    padding-top: ${({ $bannerHeight }) => ($bannerHeight ? `${$bannerHeight}px` : '0')};
    transition: padding-top 0.3s ease;
    position: relative;
`;

export const SidebarBackdrop = styled.div`
    display: none;

    /* Tablet: Show backdrop when sidebar is expanded */
    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.sm || defaultTheme.breakpoints.sm) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.md || defaultTheme.breakpoints.md}) {
        display: ${({ $show }) => ($show ? 'block' : 'none')};
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.45);
        z-index: 100;
        backdrop-filter: blur(2px);
        -webkit-backdrop-filter: blur(2px);
        transition: opacity 0.3s ease, visibility 0.3s ease;
        opacity: ${({ $show }) => ($show ? 1 : 0)};
        visibility: ${({ $show }) => ($show ? 'visible' : 'hidden')};
    }
`;

export const StyledSider = styled(Layout.Sider)`
    position: fixed !important;
    left: 0;
    top: 0;
    bottom: 0;
    height: 100vh;
    overflow: auto;
    z-index: 100;
    background: #001e3d !important;
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
    transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
    ${({ $animationType, collapsed }) => getSidebarAnimation($animationType, collapsed)}

    /* Mobile (≤ 768px): Hide sidebar completely, use drawer */
    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        display: none !important;
    }

    /* Tablet (769px - 992px): Show sidebar as overlay */
    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.sm || defaultTheme.breakpoints.sm) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.md || defaultTheme.breakpoints.md}) {
        transform: ${({ collapsed }) => (collapsed ? 'translateX(0)' : 'translateX(0)')};
        box-shadow: ${({ collapsed }) => (collapsed ? '2px 0 8px rgba(0, 0, 0, 0.15)' : '4px 0 20px rgba(0, 0, 0, 0.3)')};
        z-index: 101;
    }

    &::-webkit-scrollbar {
        width: 6px;
    }

    &::-webkit-scrollbar-track {
        background: transparent;
    }

    &::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 3px;

        &:hover {
            background: rgba(255, 255, 255, 0.3);
        }
    }

    .ant-layout-sider-trigger {
        background: rgba(255, 255, 255, 0.1);
        border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
`;

export const SidebarLogo = styled.div`
    height: 72px;
    display: flex;
    align-items: center;
    justify-content: ${({ $collapsed }) => ($collapsed ? 'center' : 'flex-start')};
    padding: ${({ theme: t, $collapsed }) => 
        $collapsed 
            ? `0 ${t?.spacing?.md || defaultTheme.spacing.md}` 
            : `0 ${t?.spacing?.lg || defaultTheme.spacing.lg}`};
    color: #fff;
    font-size: ${({ $collapsed }) => ($collapsed ? '18px' : '20px')};
    font-weight: 700;
    font-family: "Montserrat Alternates", sans-serif;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    position: relative;
`;

export const SidebarMenu = styled(Menu)`
    background: transparent !important;
    border: none !important;
    padding: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};

    .ant-menu-item {
        margin: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)} 0 !important;
        border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)} !important;
        height: 48px !important;
        line-height: 48px !important;
        color: rgba(255, 255, 255, 0.8) !important;
        transition: all 0.3s ease !important;

        &:hover {
            background: rgba(255, 255, 255, 0.15) !important;
            color: #fff !important;
        }

        &.ant-menu-item-selected {
            background: rgba(255, 255, 255, 0.2) !important;
            color: #fff !important;
            font-weight: 600 !important;

            &::after {
                display: none;
            }
        }

        .anticon {
            font-size: 18px;
        }
    }

    .ant-menu-submenu {
        .ant-menu-submenu-title {
            margin: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)} 0 !important;
            border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)} !important;
            height: 48px !important;
            line-height: 48px !important;
            color: rgba(255, 255, 255, 0.8) !important;
            transition: all 0.3s ease !important;

            &:hover {
                background: rgba(255, 255, 255, 0.15) !important;
                color: #fff !important;
            }

            &.ant-menu-submenu-open {
                background: rgba(255, 255, 255, 0.1) !important;
            }
        }

        .ant-menu {
            background: rgba(0, 0, 0, 0.2) !important;
            padding-left: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)} !important;

            .ant-menu-item {
                padding-left: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)} !important;
            }
        }
    }
`;

export const GlassyHeader = styled.div`
    position: sticky;
    top: 0;
    z-index: 1000;
    transition: all 0.3s ease;
    backdrop-filter: ${({ $scrolled }) => ($scrolled ? 'blur(20px)' : 'blur(10px)')};
    -webkit-backdrop-filter: ${({ $scrolled }) => ($scrolled ? 'blur(20px)' : 'blur(10px)')};
    background: ${({ $scrolled, theme: t }) => getHeaderGradient($scrolled, t?.colors)};
    box-shadow: ${({ $scrolled }) =>
        $scrolled
            ? '0 2px 8px rgba(0, 0, 0, 0.1)'
            : '0 1px 4px rgba(0, 0, 0, 0.05)'};
    border-bottom: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        position: sticky;
    }
`;

export const StyledHeader = styled(Layout.Header)`
    height: 72px;
    padding: 0 !important;
    line-height: 72px;
    background: transparent !important;
`;

export const HeaderContent = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    height: 100%;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        padding: 0 ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }

    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.xs || defaultTheme.breakpoints.xs) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        padding: 0 ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }
`;

export const PageTitle = styled.h1`
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    font-family: "Montserrat Alternates", sans-serif;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        font-size: 18px;
    }

    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.xs || defaultTheme.breakpoints.xs) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        font-size: 18px;
    }
`;

export const HeaderRight = styled.div`
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
`;

export const ThemeToggle = styled.div`
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    background: ${({ theme: t }) => (t?.colors?.background?.paper || defaultTheme.colors.background.paper)};
    border: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    font-size: 20px;
    transition: all 0.3s ease;

    &:hover {
        background: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
        color: #fff;
        border-color: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
        transform: scale(1.05);
    }
`;

export const UserInfo = styled.div`
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    padding: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)} ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
    border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)};
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
        background: ${({ theme: t }) => (t?.colors?.background?.paper || defaultTheme.colors.background.paper)};
    }

    /* Mobile: Hide user name/role text, show only avatar */
    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        gap: 0;
        padding: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};

        > div:last-child {
            display: none;
        }
    }

    /* Tablet: Reduce gap */
    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.xs || defaultTheme.breakpoints.xs) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        gap: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
        padding: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)} ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
    }
`;

export const UserAvatar = styled.div`
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${({ $primaryColor }) => $primaryColor || defaultTheme.colors.primary};
    color: #fff;
    font-weight: 600;
    font-size: 14px;
    font-family: "Montserrat Alternates", sans-serif;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
`;

export const UserName = styled.div`
    font-size: 14px;
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    font-family: "Montserrat Alternates", sans-serif;
    line-height: 1.2;
`;

export const UserRole = styled.div`
    font-size: 12px;
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
    font-family: "Montserrat Alternates", sans-serif;
    line-height: 1.2;
    text-transform: capitalize;
`;

export const RightLayout = styled(Layout)`
    margin-left: ${({ $sidebarCollapsed }) => ($sidebarCollapsed ? '80px' : '260px')};
    transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        margin-left: 0 !important;
    }

    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.sm || defaultTheme.breakpoints.sm) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.md || defaultTheme.breakpoints.md}) {
        margin-left: ${({ $sidebarCollapsed }) => ($sidebarCollapsed ? '80px' : '0')};
    }
`;

export const StyledContent = styled(Layout.Content)`
    min-height: calc(100vh - 72px);
    padding: ${({ theme: t }) => (t?.spacing?.lg || defaultTheme.spacing.lg)};
    background: ${({ theme: t }) => (t?.colors?.background?.default || defaultTheme.colors.background.default)};
    overflow-y: auto;

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.xs || defaultTheme.breakpoints.xs}) {
        padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }

    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.xs || defaultTheme.breakpoints.xs) + 1}px`}) and (max-width: ${({ theme: t }) => t?.breakpoints?.sm || defaultTheme.breakpoints.sm}) {
        padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }
`;

export const SidebarToggleButton = styled.div`
    position: absolute;
    right: -20px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 1002;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: ${({ theme: t }) => (t?.colors?.background?.default || defaultTheme.colors.background.default)};
    border: 2px solid ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    color: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
    font-size: 18px;

    &:hover {
        transform: translateY(-50%) scale(1.1);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        background: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
        color: #ffffff;
    }

    &:active {
        transform: translateY(-50%) scale(0.95);
    }

    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.md || defaultTheme.breakpoints.md) + 1}px`}) {
        display: flex;
    }

    @media (max-width: ${({ theme: t }) => t?.breakpoints?.md || defaultTheme.breakpoints.md}) {
        display: none !important;
    }
`;

const BaseHeaderButton = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)};
    background: ${({ theme: t }) => (t?.colors?.background?.paper || defaultTheme.colors.background.paper)};
    border: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    cursor: pointer;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    font-size: 20px;
    transition: all 0.3s ease;

    &:hover {
        background: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
        color: ${({ theme: t }) => (t?.colors?.background?.default || defaultTheme.colors.background.default)};
        border-color: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
    }
`;

export const HeaderToggleButton = styled(BaseHeaderButton)`
    display: none;

    /* Mobile and Tablet: Show menu button */
    @media (max-width: ${({ theme: t }) => t?.breakpoints?.md || defaultTheme.breakpoints.md}) {
        display: flex;
    }
`;

export const HeaderSidebarToggle = styled(BaseHeaderButton)`
    display: none;

    /* Desktop only: Show sidebar toggle in header */
    @media (min-width: ${({ theme: t }) => `${parseInt(t?.breakpoints?.md || defaultTheme.breakpoints.md) + 1}px`}) {
        display: flex;
    }
`;

export const OutsideContentWrapper = styled.div`
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${({ theme: t }) => (t?.colors?.background?.paper || defaultTheme.colors.background.paper)};
    position: relative;
    
    /* Allow child components to override background */
    > * {
        position: relative;
        z-index: 1;
    }
`;

export const DrawerContent = styled.div`
    background: #001e3d;
    height: 100%;
    overflow-y: auto;
`;
