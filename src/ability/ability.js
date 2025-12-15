// CASL ability builder for RBAC

import { AbilityBuilder, createMongoAbility } from '@casl/ability';

export const buildAbilityFromUser = (user) => {
    const { can, cannot, build } = new AbilityBuilder(createMongoAbility);

    if (!user) {
        return build();
    }

    const role = user.role || 'guest';

    switch (role) {
        case 'super-admin':
            can('manage', 'all');
            break;

        case 'admin':
            can('read', 'Order');
            can('update', 'Order');
            can('read', 'Quote');
            cannot('delete', 'Order');
            can('read', 'Dashboard');
            can('manage', 'Staff');
            can('manage', 'Doctors');
            can('manage', 'Rooms');
            can('manage', 'Appointments');
            break;

        case 'guest':
            can('read', 'Order');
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

