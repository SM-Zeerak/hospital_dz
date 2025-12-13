// CASL route guard for RBAC

import { Navigate } from 'react-router-dom';
import { useAbility } from '@ability/AbilityProvider';

const RequireAbility = ({ children, can }) => {
    const ability = useAbility();
    
    if (!can || can.length === 0) {
        return children;
    }

    const canAccess = can.every(([action, subject]) => {
        return ability.can(action, subject);
    });

    if (!canAccess) {
        return <Navigate to="/not-authorized" replace />;
    }

    return children;
};

export default RequireAbility;

