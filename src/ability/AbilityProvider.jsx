// CASL Ability provider for RBAC

import { createContext, useContext, useMemo } from 'react';
import { buildAbilityFromUser } from './ability';
import { useAuth } from '@context/AuthProvider';
import { useUserData } from '@hooks/useUserData';

const AbilityContext = createContext(null);

export const AbilityProvider = ({ children }) => {
    const { user } = useAuth();
    const { data: userData } = useUserData();
    
    // Merge user and userData for ability building
    const userWithData = useMemo(() => {
        if (!user) return null;
        return {
            ...user,
            ...userData,
            userData, // Keep userData reference for nested access
        };
    }, [user, userData]);
    
    const ability = useMemo(() => buildAbilityFromUser(userWithData), [userWithData]);

    return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>;
};

export const useAbility = () => {
    const context = useContext(AbilityContext);
    if (!context) {
        throw new Error('useAbility must be used within AbilityProvider');
    }
    return context;
};

