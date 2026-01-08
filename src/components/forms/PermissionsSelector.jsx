// Permissions selector component for staff and nurse forms

import React, { useState } from 'react';
import { Checkbox, Card, Space, Divider } from 'antd';
import { HiOutlineShieldCheck, HiOutlineEye, HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import { theme } from '@theme/theme';
import styled from 'styled-components';

const defaultTheme = theme;

const PermissionsContainer = styled.div`
    margin-top: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
`;

const PermissionsCard = styled(Card)`
    background: ${({ theme: t }) => (t?.colors?.background?.light || defaultTheme.colors.background.light)};
    border: 1px solid ${({ theme: t }) => (t?.colors?.border || defaultTheme.colors.border)};
    border-radius: ${({ theme: t }) => (t?.borderRadius?.md || defaultTheme.borderRadius.md)};
    margin-bottom: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};

    .ant-card-body {
        padding: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    }
`;

const ResourceTitle = styled.h4`
    font-size: 14px;
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    margin: 0 0 ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)} 0;
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
`;

const ActionsContainer = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)};
    margin-top: ${({ theme: t }) => (t?.spacing?.sm || defaultTheme.spacing.sm)};
`;

const ActionCheckbox = styled(Checkbox)`
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
    font-size: 13px;
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};

    .ant-checkbox-checked .ant-checkbox-inner {
        background-color: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
        border-color: ${({ theme: t }) => (t?.colors?.primary || defaultTheme.colors.primary)};
    }
`;

const SectionTitle = styled.h3`
    font-size: 16px;
    font-weight: 600;
    color: ${({ theme: t }) => (t?.colors?.text?.primary || defaultTheme.colors.text.primary)};
    margin: 0 0 ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)} 0;
    display: flex;
    align-items: center;
    gap: ${({ theme: t }) => (t?.spacing?.xs || defaultTheme.spacing.xs)};
`;

const InfoText = styled.p`
    font-size: 12px;
    color: ${({ theme: t }) => (t?.colors?.text?.secondary || defaultTheme.colors.text.secondary)};
    margin: 0 0 ${({ theme: t }) => (t?.spacing?.md || defaultTheme.spacing.md)} 0;
`;

// Define all available resources and their actions
export const PERMISSION_RESOURCES = [
    {
        key: 'dashboard',
        label: 'Dashboard',
        permissions: [
            { action: 'view', label: 'View Dashboard', icon: <HiOutlineEye /> },
        ],
    },
    {
        key: 'appointments',
        label: 'Appointments',
        permissions: [
            { action: 'view', label: 'View Appointments', icon: <HiOutlineEye /> },
            { action: 'add', label: 'Add Appointments', icon: <HiOutlinePlus /> },
            { action: 'edit', label: 'Edit Appointments', icon: <HiOutlinePencil /> },
            { action: 'delete', label: 'Delete Appointments', icon: <HiOutlineTrash /> },
        ],
    },
    {
        key: 'patients',
        label: 'Patients (OPD)',
        permissions: [
            { action: 'view', label: 'View Patients', icon: <HiOutlineEye /> },
            { action: 'add', label: 'Add Patients', icon: <HiOutlinePlus /> },
            { action: 'edit', label: 'Edit Patients', icon: <HiOutlinePencil /> },
            { action: 'delete', label: 'Delete Patients', icon: <HiOutlineTrash /> },
        ],
    },
    {
        key: 'ipd_patients',
        label: 'IPD Patients',
        permissions: [
            { action: 'view', label: 'View IPD Patients', icon: <HiOutlineEye /> },
            { action: 'add', label: 'Admit Patients', icon: <HiOutlinePlus /> },
            { action: 'edit', label: 'Edit IPD Patients', icon: <HiOutlinePencil /> },
            { action: 'delete', label: 'Discharge Patients', icon: <HiOutlineTrash /> },
        ],
    },
    {
        key: 'doctors',
        label: 'Doctors',
        permissions: [
            { action: 'view', label: 'View Doctors', icon: <HiOutlineEye /> },
            { action: 'add', label: 'Add Doctors', icon: <HiOutlinePlus /> },
            { action: 'edit', label: 'Edit Doctors', icon: <HiOutlinePencil /> },
            { action: 'delete', label: 'Delete Doctors', icon: <HiOutlineTrash /> },
        ],
    },
    {
        key: 'staff',
        label: 'Staff',
        permissions: [
            { action: 'view', label: 'View Staff', icon: <HiOutlineEye /> },
            { action: 'add', label: 'Add Staff', icon: <HiOutlinePlus /> },
            { action: 'edit', label: 'Edit Staff', icon: <HiOutlinePencil /> },
            { action: 'delete', label: 'Delete Staff', icon: <HiOutlineTrash /> },
        ],
    },
    {
        key: 'nurses',
        label: 'Nurses',
        permissions: [
            { action: 'view', label: 'View Nurses', icon: <HiOutlineEye /> },
            { action: 'add', label: 'Add Nurses', icon: <HiOutlinePlus /> },
            { action: 'edit', label: 'Edit Nurses', icon: <HiOutlinePencil /> },
            { action: 'delete', label: 'Delete Nurses', icon: <HiOutlineTrash /> },
        ],
    },
    {
        key: 'rooms',
        label: 'Rooms',
        permissions: [
            { action: 'view', label: 'View Rooms', icon: <HiOutlineEye /> },
            { action: 'add', label: 'Add Rooms', icon: <HiOutlinePlus /> },
            { action: 'edit', label: 'Edit Rooms', icon: <HiOutlinePencil /> },
            { action: 'delete', label: 'Delete Rooms', icon: <HiOutlineTrash /> },
        ],
    },
    {
        key: 'finance',
        label: 'Finance',
        permissions: [
            { action: 'view', label: 'View Finance', icon: <HiOutlineEye /> },
            { action: 'add', label: 'Add Transactions', icon: <HiOutlinePlus /> },
            { action: 'edit', label: 'Edit Transactions', icon: <HiOutlinePencil /> },
            { action: 'delete', label: 'Delete Transactions', icon: <HiOutlineTrash /> },
        ],
    },
    {
        key: 'reports',
        label: 'Reports',
        permissions: [
            { action: 'view', label: 'View Reports', icon: <HiOutlineEye /> },
        ],
    },
    {
        key: 'settings',
        label: 'Settings',
        permissions: [
            { action: 'view', label: 'View Settings', icon: <HiOutlineEye /> },
            { action: 'edit', label: 'Edit Settings', icon: <HiOutlinePencil /> },
        ],
    },
];

const PermissionsSelector = ({ value = [], onChange, disabled = false }) => {
    const [selectedPermissions, setSelectedPermissions] = useState(value || []);

    // Update state when value prop changes
    React.useEffect(() => {
        if (value && Array.isArray(value)) {
            setSelectedPermissions(value);
        }
    }, [value]);

    const handlePermissionChange = (resourceKey, action, checked) => {
        const permissionKey = `${action}_${resourceKey}`;
        let newPermissions;

        if (checked) {
            newPermissions = [...selectedPermissions, permissionKey];
        } else {
            newPermissions = selectedPermissions.filter((p) => p !== permissionKey);
        }

        setSelectedPermissions(newPermissions);
        if (onChange) {
            onChange(newPermissions);
        }
    };

    const isPermissionSelected = (resourceKey, action) => {
        const permissionKey = `${action}_${resourceKey}`;
        return selectedPermissions.includes(permissionKey);
    };

    const handleSelectAll = (resourceKey, checked) => {
        const resource = PERMISSION_RESOURCES.find((r) => r.key === resourceKey);
        if (!resource) return;

        let newPermissions = [...selectedPermissions];

        if (checked) {
            // Add all permissions for this resource
            resource.permissions.forEach((perm) => {
                const permissionKey = `${perm.action}_${resourceKey}`;
                if (!newPermissions.includes(permissionKey)) {
                    newPermissions.push(permissionKey);
                }
            });
        } else {
            // Remove all permissions for this resource
            resource.permissions.forEach((perm) => {
                const permissionKey = `${perm.action}_${resourceKey}`;
                newPermissions = newPermissions.filter((p) => p !== permissionKey);
            });
        }

        setSelectedPermissions(newPermissions);
        if (onChange) {
            onChange(newPermissions);
        }
    };

    const isAllSelected = (resourceKey) => {
        const resource = PERMISSION_RESOURCES.find((r) => r.key === resourceKey);
        if (!resource) return false;

        return resource.permissions.every((perm) => {
            const permissionKey = `${perm.action}_${resourceKey}`;
            return selectedPermissions.includes(permissionKey);
        });
    };

    return (
        <PermissionsContainer>
            <SectionTitle>
                <HiOutlineShieldCheck style={{ fontSize: '18px', color: theme.colors.primary }} />
                Access Permissions
            </SectionTitle>
            <InfoText>
                Select the resources and actions this user can access. You can select individual actions or select all for a resource.
            </InfoText>

            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                {PERMISSION_RESOURCES.map((resource) => (
                    <PermissionsCard key={resource.key}>
                        <ResourceTitle>
                            {resource.label}
                            <Checkbox
                                checked={isAllSelected(resource.key)}
                                indeterminate={
                                    resource.permissions.some((perm) => {
                                        const permissionKey = `${perm.action}_${resource.key}`;
                                        return selectedPermissions.includes(permissionKey);
                                    }) && !isAllSelected(resource.key)
                                }
                                onChange={(e) => handleSelectAll(resource.key, e.target.checked)}
                                disabled={disabled}
                                style={{ marginLeft: 'auto' }}
                            >
                                Select All
                            </Checkbox>
                        </ResourceTitle>
                        <Divider style={{ margin: `${theme.spacing.xs} 0` }} />
                        <ActionsContainer>
                            {resource.permissions.map((permission) => (
                                <ActionCheckbox
                                    key={`${permission.action}_${resource.key}`}
                                    checked={isPermissionSelected(resource.key, permission.action)}
                                    onChange={(e) => handlePermissionChange(resource.key, permission.action, e.target.checked)}
                                    disabled={disabled}
                                >
                                    <span style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.xs }}>
                                        {permission.icon}
                                        {permission.label}
                                    </span>
                                </ActionCheckbox>
                            ))}
                        </ActionsContainer>
                    </PermissionsCard>
                ))}
            </Space>
        </PermissionsContainer>
    );
};

export default PermissionsSelector;

