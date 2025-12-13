// CASL Ability provider for RBAC

import { createContext, useContext, useMemo } from 'react';
import { buildAbilityFromUser } from './ability';
import { useAuth } from '@context/AuthProvider';

const AbilityContext = createContext(null);

export const AbilityProvider = ({ children }) => {
    const { user } = useAuth();
    const ability = useMemo(() => buildAbilityFromUser(user), [user]);

    return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>;
};

export const useAbility = () => {
    const context = useContext(AbilityContext);
    if (!context) {
        throw new Error('useAbility must be used within AbilityProvider');
    }
    return context;
};

