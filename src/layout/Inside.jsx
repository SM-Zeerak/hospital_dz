// Professional authenticated layout with sticky glassy header

import { useState, useEffect, useRef } from 'react';
import { Layout, Menu, Avatar, Dropdown, Popover, Space, Drawer } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    HiMenuAlt3,
    HiX,
    HiOutlineUser,
    HiOutlineLogout,
    HiOutlineCog,
    HiOutlineViewGrid,
    HiMenu,
    HiOutlineUserGroup,
    HiOutlineUserCircle,
    HiOutlineHome,
    HiOutlineCalendar,
} from 'react-icons/hi';
import { MdPalette } from 'react-icons/md';
import { useUIStore } from '@stores/ui.store';
import { useThemeStore } from '@stores/theme.store';
import { useAuth } from '@context/AuthProvider';
import { useUserData } from '@hooks/useUserData';
import { useLogout } from '@hooks/useAuth';
import { theme } from '@theme/theme';
import DeviceConflictOverlay from '@components/ui/DeviceConflictOverlay';
import AlertBanner from '@components/ui/AlertBanner';
import {
    InsideLayoutContainer,
    StyledSider,
    StyledHeader,
    StyledContent,
    HeaderContent,
    PageTitle,
    HeaderRight,
    UserInfo,
    UserName,
    UserRole,
    ThemeToggle,
    GlassyHeader,
    SidebarLogo,
    SidebarMenu,
    UserAvatar,
    SidebarToggleButton,
    HeaderToggleButton,
    HeaderSidebarToggle,
    RightLayout,
    SidebarBackdrop,
    DrawerContent,
} from './style';

const { Content } = Layout;

const Inside = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { sidebarCollapsed, toggleSidebar, sidebarAnimation, sidebarAnimationOptions, setSidebarAnimation } = useUIStore();
    const { primaryColor, themeColors, setPrimaryColor } = useThemeStore();
    const {
        user,
        deviceConflict,
        setDeviceConflict,
        handleDeviceConflictVerify,
        passwordCompromised,
        setPasswordCompromised,
    } = useAuth();
    const { data: userData } = useUserData();
    const logoutMutation = useLogout();
    const [scrolled, setScrolled] = useState(false);
    const [bannerHeight, setBannerHeight] = useState(0);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
    const contentRef = useRef(null);

    useEffect(() => {
        const contentElement = contentRef.current;
        if (!contentElement) return;

        const handleScroll = () => {
            setScrolled(contentElement.scrollTop > 10);
        };

        contentElement.addEventListener('scroll', handleScroll);
        return () => contentElement.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > parseInt(theme.breakpoints.md)) {
                setMobileDrawerOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/') return 'Dashboard';
        return path.split('/').pop().charAt(0).toUpperCase() + path.split('/').pop().slice(1);
    };

    const menuItems = [
        {
            key: '/',
            icon: <HiOutlineViewGrid />,
            label: 'Dashboard',
        },
        {
            key: '/staff',
            icon: <HiOutlineUserGroup />,
            label: 'Staff',
        },
        {
            key: '/doctors',
            icon: <HiOutlineUserCircle />,
            label: 'Doctors',
        },
        {
            key: '/patients',
            icon: <HiOutlineUserGroup />,
            label: 'Patient Management',
        },
        {
            key: '/rooms',
            icon: <HiOutlineHome />,
            label: 'Room Management',
        },
        {
            key: '/appointments',
            icon: <HiOutlineCalendar />,
            label: 'Appointments',
        },
    ];

    const userMenuItems = [
        {
            key: 'profile',
            icon: <HiOutlineUser />,
            label: 'Profile',
            onClick: () => navigate('/profile'),
        },
        {
            key: 'settings',
            icon: <HiOutlineCog />,
            label: 'Settings',
            onClick: () => navigate('/settings'),
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            icon: <HiOutlineLogout />,
            label: 'Logout',
            danger: true,
            onClick: () => logoutMutation.mutate(),
        },
    ];

    const { layoutStyle, layoutStyles, setLayoutStyle } = useUIStore();

    const themeContent = (
        <div style={{ padding: '12px', minWidth: '280px' }}>
            <div style={{ marginBottom: '12px' }}>
                <div style={{ marginBottom: '8px', fontSize: '12px', color: '#8c8c8c', fontWeight: 600 }}>Theme Color</div>
                <Space wrap>
                    {themeColors.map((color) => (
                        <div
                            key={color.value}
                            onClick={() => setPrimaryColor(color.value)}
                            style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                backgroundColor: color.value,
                                cursor: 'pointer',
                                border: primaryColor === color.value ? '3px solid #fff' : '2px solid transparent',
                                boxShadow: primaryColor === color.value ? `0 0 0 2px ${color.value}` : 'none',
                                transition: 'all 0.2s',
                            }}
                            title={color.name}
                        />
                    ))}
                </Space>
            </div>
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '12px' }}>
                <div style={{ marginBottom: '8px', fontSize: '12px', color: '#8c8c8c', fontWeight: 600 }}>Layout Style</div>
                <Space direction="vertical" style={{ width: '100%' }} size="small">
                    {layoutStyles.map((style) => (
                        <div
                            key={style.value}
                            onClick={() => setLayoutStyle(style.value)}
                            style={{
                                padding: '8px 12px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                backgroundColor: layoutStyle === style.value ? primaryColor : 'transparent',
                                color: layoutStyle === style.value ? '#fff' : '#262626',
                                border: `1px solid ${layoutStyle === style.value ? primaryColor : '#d9d9d9'}`,
                                transition: 'all 0.2s',
                                fontSize: '13px',
                                fontWeight: layoutStyle === style.value ? 600 : 400,
                            }}
                        >
                            {style.name}
                        </div>
                    ))}
                </Space>
            </div>
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '12px', marginTop: '12px' }}>
                <div style={{ marginBottom: '8px', fontSize: '12px', color: '#8c8c8c', fontWeight: 600 }}>Sidebar Animation</div>
                <Space direction="vertical" style={{ width: '100%' }} size="small">
                    {sidebarAnimationOptions.map((anim) => (
                        <div
                            key={anim.value}
                            onClick={() => setSidebarAnimation(anim.value)}
                            style={{
                                padding: '8px 12px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                backgroundColor: sidebarAnimation === anim.value ? primaryColor : 'transparent',
                                color: sidebarAnimation === anim.value ? '#fff' : '#262626',
                                border: `1px solid ${sidebarAnimation === anim.value ? primaryColor : '#d9d9d9'}`,
                                transition: 'all 0.2s',
                                fontSize: '13px',
                                fontWeight: sidebarAnimation === anim.value ? 600 : 400,
                            }}
                        >
                            {anim.name}
                        </div>
                    ))}
                </Space>
            </div>
        </div>
    );

    const displayName = userData?.displayName || user?.displayName || 'User';
    const role = userData?.role || 'user';
    const userInitials = displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    const handleChangePassword = () => {
        navigate('/settings?tab=password');
    };

    const handleContactAdmin = () => {
        window.location.href = 'mailto:admin@example.com?subject=Password Compromise Alert';
    };

    return (
        <InsideLayoutContainer $bannerHeight={bannerHeight}>
            <AlertBanner
                visible={passwordCompromised}
                type="error"
                message="⚠️ Your password may be compromised. Your account was accessed from another device. For security, please"
                links={[
                    {
                        text: 'change your password',
                        onClick: handleChangePassword,
                    },
                    {
                        text: 'contact admin',
                        href: 'mailto:admin@example.com',
                        onClick: handleContactAdmin,
                    },
                ]}
                onDismiss={() => setPasswordCompromised(false)}
                onHeightChange={setBannerHeight}
            />
            <DeviceConflictOverlay
                visible={deviceConflict}
                onVerify={handleDeviceConflictVerify}
                onCancel={() => {
                    setDeviceConflict(false);
                    logoutMutation.mutate();
                }}
            />

            <SidebarBackdrop 
                $show={!sidebarCollapsed} 
                onClick={() => toggleSidebar()}
            />
            <Layout>
                <StyledSider
                    collapsed={sidebarCollapsed}
                    width={260}
                    collapsedWidth={80}
                    $animationType={sidebarAnimation}
                >
                    <SidebarLogo $collapsed={sidebarCollapsed}>
                        {sidebarCollapsed ? <HiOutlineViewGrid style={{ fontSize: '24px' }} /> : 'Dynamix Zone'}
                    </SidebarLogo>
                    <SidebarMenu
                        theme="dark"
                        mode="inline"
                        selectedKeys={[location.pathname]}
                        items={menuItems}
                        onClick={({ key }) => {
                            navigate(key);
                            setMobileDrawerOpen(false);
                        }}
                        inlineCollapsed={sidebarCollapsed}
                    />
                    <SidebarToggleButton onClick={toggleSidebar}>
                        {sidebarCollapsed ? <HiMenuAlt3 /> : <HiX />}
                    </SidebarToggleButton>
                </StyledSider>
                <RightLayout $sidebarCollapsed={sidebarCollapsed}>
                    <GlassyHeader $scrolled={scrolled}>
                        <StyledHeader>
                            <HeaderContent>
                                <Space size="large">
                                    <HeaderToggleButton onClick={() => setMobileDrawerOpen(true)}>
                                        <HiMenu />
                                    </HeaderToggleButton>
                                    <HeaderSidebarToggle onClick={toggleSidebar}>
                                        {sidebarCollapsed ? <HiMenuAlt3 /> : <HiX />}
                                    </HeaderSidebarToggle>
                                    <PageTitle>{getPageTitle()}</PageTitle>
                                </Space>
                                <HeaderRight>
                                    <Dropdown
                                        menu={{ items: userMenuItems }}
                                        placement="bottomRight"
                                        trigger={['click']}
                                    >
                                        <UserInfo>
                                            <UserAvatar $primaryColor={primaryColor}>
                                                {userInitials}
                                            </UserAvatar>
                                            <div>
                                                <UserName>{displayName}</UserName>
                                                <UserRole>{role}</UserRole>
                                            </div>
                                        </UserInfo>
                                    </Dropdown>
                                </HeaderRight>
                            </HeaderContent>
                        </StyledHeader>
                    </GlassyHeader>
                    <StyledContent ref={contentRef}>
                        {children}
                    </StyledContent>
                </RightLayout>
            </Layout>

            <Drawer
                title="Dynamix Zone"
                placement="left"
                onClose={() => setMobileDrawerOpen(false)}
                open={mobileDrawerOpen}
                width="100%"
                styles={{ body: { padding: 0 } }}
                rootClassName="mobile-drawer"
            >
                <DrawerContent>
                    <SidebarMenu
                        theme="dark"
                        mode="inline"
                        selectedKeys={[location.pathname]}
                        items={menuItems}
                        onClick={({ key }) => {
                            navigate(key);
                            setMobileDrawerOpen(false);
                        }}
                    />
                    </DrawerContent>
            </Drawer>
        </InsideLayoutContainer>
    );
};

export default Inside;
