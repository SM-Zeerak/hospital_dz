// CASL ability builder for RBAC with permissions support

import { AbilityBuilder, createMongoAbility } from '@casl/ability';
import { hasPermission, hasResourcePermission } from '@utils/permissions';

export const buildAbilityFromUser = (user) => {
    const { can, cannot, build } = new AbilityBuilder(createMongoAbility);

    if (!user) {
        return build();
    }

    const role = user.role || 'guest';
    const permissions = user.permissions || [];
    const userData = user.userData || {};

    // If user has permissions array, use permission-based access
    if (permissions && permissions.length > 0) {
        // Check for all_access
        if (hasPermission(permissions, 'all_access')) {
            can('manage', 'all');
            return build();
        }

        // Map permissions to CASL abilities
        if (hasPermission(permissions, 'view_dashboard')) {
            can('read', 'Dashboard');
        }

        if (hasPermission(permissions, 'manage_appointments')) {
            can('manage', 'Appointments');
        } else if (hasPermission(permissions, 'view_dashboard')) {
            can('read', 'Appointments');
        }

        if (hasPermission(permissions, 'manage_patients')) {
            can('manage', 'Patients');
        } else if (hasPermission(permissions, 'view_dashboard')) {
            can('read', 'Patients');
        }

        if (hasPermission(permissions, 'manage_employees')) {
            can('manage', 'Staff');
            can('manage', 'Doctors');
            can('manage', 'Nurses');
        } else {
            // Check granular permissions
            if (hasPermission(permissions, 'view_staff') || hasPermission(permissions, 'add_staff') || hasPermission(permissions, 'edit_staff') || hasPermission(permissions, 'delete_staff')) {
                can('read', 'Staff');
            }
            if (hasPermission(permissions, 'view_doctors') || hasPermission(permissions, 'add_doctors') || hasPermission(permissions, 'edit_doctors') || hasPermission(permissions, 'delete_doctors')) {
                can('read', 'Doctors');
            }
            if (hasPermission(permissions, 'view_nurses') || hasPermission(permissions, 'add_nurses') || hasPermission(permissions, 'edit_nurses') || hasPermission(permissions, 'delete_nurses')) {
                can('read', 'Nurses');
            }
            // Fallback to view_dashboard for basic read access
            if (hasPermission(permissions, 'view_dashboard')) {
                can('read', 'Staff');
                can('read', 'Doctors');
                can('read', 'Nurses');
            }
        }

        if (hasPermission(permissions, 'schedule_doctors')) {
            can('manage', 'Doctors');
        }

        if (hasPermission(permissions, 'manage_finance') || hasPermission(permissions, 'manage_ledger')) {
            can('manage', 'Finance');
        }

        if (hasPermission(permissions, 'manage_hr')) {
            can('manage', 'HR');
        }

        if (hasPermission(permissions, 'manage_settings')) {
            can('manage', 'Settings');
        }

        // IPD Management permissions
        if (hasPermission(permissions, 'view_rooms') || hasPermission(permissions, 'add_rooms') || hasPermission(permissions, 'edit_rooms') || hasPermission(permissions, 'delete_rooms')) {
            can('read', 'Rooms');
        }
        if (hasPermission(permissions, 'add_rooms')) {
            can('create', 'Rooms');
        }
        if (hasPermission(permissions, 'edit_rooms')) {
            can('update', 'Rooms');
        }
        if (hasPermission(permissions, 'delete_rooms')) {
            can('delete', 'Rooms');
        }

        // IPD Patients permissions
        if (hasPermission(permissions, 'view_ipd_patients') || hasPermission(permissions, 'add_ipd_patients') || hasPermission(permissions, 'edit_ipd_patients') || hasPermission(permissions, 'delete_ipd_patients')) {
            can('read', 'IPDPatients');
        }
        if (hasPermission(permissions, 'add_ipd_patients')) {
            can('create', 'IPDPatients');
        }
        if (hasPermission(permissions, 'edit_ipd_patients')) {
            can('update', 'IPDPatients');
        }
        if (hasPermission(permissions, 'delete_ipd_patients')) {
            can('delete', 'IPDPatients');
        }

        return build();
    }

    // Fallback to role-based access if no permissions
    switch (role) {
        case 'super-admin':
        case 'admin':
            can('manage', 'all');
            break;

        case 'doctor':
            can('read', 'Dashboard');
            can('read', 'Appointments');
            can('update', 'Appointments');
            can('read', 'Patients');
            can('update', 'Patients');
            break;

        case 'nurse':
            can('read', 'Dashboard');
            can('read', 'Appointments');
            can('read', 'Patients');
            break;

        case 'receptionist':
            can('read', 'Dashboard');
            can('manage', 'Appointments');
            can('read', 'Patients');
            can('create', 'Patients');
            break;

        case 'hr':
            can('read', 'Dashboard');
            can('manage', 'Staff');
            can('read', 'Doctors');
            break;

        case 'finance':
            can('read', 'Dashboard');
            can('read', 'Appointments');
            can('read', 'Patients');
            can('manage', 'Finance');
            break;

        case 'guest':
            can('read', 'Dashboard');
            break;

        default:
            // For any logged-in user (including mock users), allow access to Dashboard, Staff, Doctors, and Rooms
            can('read', 'Dashboard');
            can('read', 'Staff');
            can('create', 'Staff');
            can('read', 'Doctors');
            can('create', 'Doctors');
            can('read', 'Rooms');
            can('create', 'Rooms');
            can('read', 'Appointments');
            can('create', 'Appointments');
            break;
    }

    return build();
};

