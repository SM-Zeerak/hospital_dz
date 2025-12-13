// Hook to fetch user data from Firestore including role

import { useQuery } from '@tanstack/react-query';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@configs/firebase';
import { useAuth } from '@context/AuthProvider';

export const useUserData = () => {
    const { user } = useAuth();

    return useQuery({
        queryKey: ['userData', user?.uid],
        queryFn: async () => {
            if (!user?.uid) return null;

            const userDocRef = doc(db, 'users', user.uid);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
                return {
                    uid: user.uid,
                    ...userDoc.data(),
                };
            }

            return {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                role: 'user',
            };
        },
        enabled: !!user?.uid,
        staleTime: 5 * 60 * 1000,
        gcTime: 5 * 60 * 1000,
    });
};

