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
    HiOutlineOfficeBuilding,
    HiOutlineUsers,
    HiOutlineClock,
    HiOutlineCurrencyDollar,
    HiOutlineCash,
    HiOutlineDocumentText,
} from 'react-icons/hi';
import { MdPalette } from 'react-icons/md';
import { useUIStore } from '@stores/ui.store';
import { useThemeStore } from '@stores/theme.store';
import { useAuth } from '@context/AuthProvider';
import { useUserData } from '@hooks/useUserData';
import { useLogout } from '@hooks/useAuth';
import { theme } from '@theme/theme';
import { hasPermission, hasResourcePermission } from '@utils/permissions';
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

    // Get user permissions
    const userPermissions = userData?.permissions || [];
    const userRole = userData?.role || user?.role || 'guest';

    // Define all menu items with permission requirements
    const allMenuItems = [
        {
            key: '/',
            icon: <HiOutlineViewGrid />,
            label: 'Dashboard',
            permission: 'view_dashboard',
            role: null, // Available to all authenticated users
        },
        {
            key: '/appointments',
            icon: <HiOutlineCalendar />,
            label: 'Appointments',
            permission: 'manage_appointments',
            role: null, // Check permission
        },
        {
            key: '/patients',
            icon: <HiOutlineUserGroup />,
            label: 'Patient Management',
            permission: 'manage_patients',
            role: null, // Check permission
        },
        {
            key: 'employees',
            icon: <HiOutlineUsers />,
            label: 'Employees',
            permission: null, // Parent item - check children
            role: null,
            children: [
                {
                    key: '/doctors',
                    icon: <HiOutlineUserCircle />,
                    label: 'Doctors',
                    permission: 'view_doctors', // Check for view permission
                    role: null,
                },
                {
                    key: '/staff',
                    icon: <HiOutlineUserGroup />,
                    label: 'Staff',
                    permission: 'view_staff', // Check for view permission
                    role: null,
                },
                {
                    key: '/nurses',
                    icon: <HiOutlineUserGroup />,
                    label: 'Nurses',
                    permission: 'view_nurses', // Check for view permission
                    role: null,
                },
                {
                    key: '/attendance',
                    icon: <HiOutlineClock />,
                    label: 'Attendance',
                    permission: 'view_staff', // Check for view permission
                    role: null,
                },
            ],
        },
        {
            key: 'ipd',
            icon: <HiOutlineOfficeBuilding />,
            label: 'IPD Management',
            permission: null, // Parent item - check children
            role: null,
            children: [
                {
                    key: '/rooms',
                    icon: <HiOutlineHome />,
                    label: 'Room Management',
                    permission: 'view_rooms', // Check for view permission
                    role: null,
                },
                {
                    key: '/ipd/patients',
                    icon: <HiOutlineOfficeBuilding />,
                    label: 'Admitted Patients',
                    permission: 'view_ipd_patients', // Check for view permission
                    role: null,
                },
            ],
        },
        {
            key: 'finance',
            icon: <HiOutlineClock />,
            label: 'Finance',
            permission: 'view_finance',
            role: null,
            children: [
                {
                    key: '/finance', // Dashboard
                    icon: <HiOutlineViewGrid />,
                    label: 'Dashboard',
                    permission: 'view_finance',
                    role: null,
                },
                {
                    key: '/finance/billing',
                    icon: <HiOutlineCurrencyDollar />,
                    label: 'Billing',
                    permission: 'view_finance', // Or view_billing if separating permissions
                    role: null,
                },
                {
                    key: '/finance/expenses',
                    icon: <HiOutlineCash />,
                    label: 'Expenses',
                    permission: 'view_finance',
                    role: null,
                },
                {
                    key: '/finance/insurance',
                    icon: <HiOutlineOfficeBuilding />, // Shield icon equivalent not imported, utilizing office building for now or existing icon
                    label: 'Insurance',
                    permission: 'view_finance',
                    role: null,
                },
                {
                    key: '/finance/payments',
                    icon: <HiOutlineCash />,
                    label: 'Payments',
                    permission: 'view_finance',
                    role: null,
                },
                {
                    key: '/finance/reports',
                    icon: <HiOutlineDocumentText />, // Need to import this
                    label: 'Reports',
                    permission: 'view_finance',
                    role: null,
                },
            ],
        },
    ];

    // Helper function to check if user can access a menu item
    const canAccessMenuItem = (item) => {
        // Admin can see everything
        if (userRole === 'admin' || userRole === 'super-admin') {
            return true;
        }

        // If no permission required, show to all authenticated users
        if (!item.permission) {
            return true;
        }

        // Check if user has the required permission
        if (userPermissions && userPermissions.length > 0) {
            // Check for granular permissions (view_doctors, view_staff, etc.)
            if (item.permission && item.permission.startsWith('view_')) {
                const resource = item.permission.replace('view_', '');
                return hasResourcePermission(userPermissions, resource, 'view') ||
                    hasResourcePermission(userPermissions, resource, 'manage') ||
                    hasPermission(userPermissions, 'manage_employees') ||
                    hasPermission(userPermissions, item.permission);
            }
            if (item.permission) {
                return hasPermission(userPermissions, item.permission);
            }
        }

        // Fallback: check role-based access
        if (userRole === 'staff' || userRole === 'receptionist') {
            // Staff/receptionist can see appointments and patients
            return item.key === '/appointments' || item.key === '/patients' || item.key === '/';
        }

        // Default: show dashboard only
        return item.key === '/';
    };

    // Filter menu items based on permissions and role
    const filteredMenuItems = allMenuItems.map((item) => {
        // Handle nested items (children)
        if (item.children && Array.isArray(item.children)) {
            // Filter children based on permissions
            const accessibleChildren = item.children.filter(canAccessMenuItem);
            // Only show parent if it has at least one accessible child
            if (accessibleChildren.length > 0) {
                return {
                    ...item,
                    children: accessibleChildren,
                };
            }
            return null;
        }

        return canAccessMenuItem(item) ? item : null;
    }).filter(Boolean);

    // Transform menu items to Ant Design Menu format
    const menuItems = filteredMenuItems.map((item) => {
        const menuItem = {
            key: item.key,
            icon: item.icon,
            label: item.label,
        };

        // Add children if they exist
        if (item.children && Array.isArray(item.children) && item.children.length > 0) {
            menuItem.children = item.children.map((child) => ({
                key: child.key,
                icon: child.icon,
                label: child.label,
            }));
        }

        return menuItem;
    });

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

    const [openKeys, setOpenKeys] = useState([]);

    // Update openKeys based on current path when location changes
    useEffect(() => {
        const path = location.pathname;
        const newOpenKeys = [];
        if (path.startsWith('/rooms') || path.startsWith('/ipd')) {
            newOpenKeys.push('ipd');
        } else if (path.startsWith('/doctors') || path.startsWith('/staff') || path.startsWith('/nurses') || path.startsWith('/attendance')) {
            newOpenKeys.push('employees');
        } else if (path.startsWith('/finance')) {
            newOpenKeys.push('finance');
        }
        setOpenKeys((prev) => [...new Set([...prev, ...newOpenKeys])]);
    }, [location.pathname]);

    const onOpenChange = (keys) => {
        // Latest open key
        const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);

        // List of root submenu keys
        const rootSubmenuKeys = ['employees', 'ipd', 'finance'];

        if (rootSubmenuKeys.indexOf(latestOpenKey) === -1) {
            setOpenKeys(keys);
        } else {
            setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
        }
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
                        openKeys={openKeys}
                        onOpenChange={onOpenChange}
                        items={menuItems}
                        onClick={({ key }) => {
                            // Only navigate if it's a route (starts with /)
                            // Parent menu items (like 'employees', 'ipd') don't start with /
                            if (key && typeof key === 'string' && key.startsWith('/')) {
                                navigate(key);
                                setMobileDrawerOpen(false);
                            }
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
                        openKeys={openKeys}
                        onOpenChange={onOpenChange}
                        items={menuItems}
                        onClick={({ key }) => {
                            // Only navigate if it's a route (starts with /)
                            // Parent menu items (like 'employees', 'ipd') don't start with /
                            if (key && typeof key === 'string' && key.startsWith('/')) {
                                navigate(key);
                                setMobileDrawerOpen(false);
                            }
                        }}
                    />
                </DrawerContent>
            </Drawer>
        </InsideLayoutContainer>
    );
};

export default Inside;
