// Authentication context provider with Firebase token management

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { firebaseService } from '@services/firebase.service';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@configs/firebase';

// Check if Firebase is configured
const isFirebaseConfigured = db !== null;

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deviceConflict, setDeviceConflict] = useState(false);
    const [passwordCompromised, setPasswordCompromised] = useState(false);

    useEffect(() => {
        const unsubscribe = firebaseService.onAuthStateChange(async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    const freshToken = await firebaseService.getIdToken();
                    const userData = {
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        displayName: firebaseUser.displayName,
                        emailVerified: firebaseUser.emailVerified,
                    };
                    setUser(userData);
                    setToken(freshToken);
                    
                    // Start real-time device conflict listener
                    firebaseService.startDeviceConflictListener(firebaseUser.uid, () => {
                        setDeviceConflict(true);
                    });

                    firebaseService.startTokenRefresh(
                        firebaseUser,
                        (newToken) => {
                            setToken(newToken);
                        },
                        () => {
                            setDeviceConflict(true);
                        }
                    );
                } catch (error) {
                    console.error('Auth state change error:', error);
                    setUser(null);
                    setToken(null);
                }
            } else {
                setUser(null);
                setToken(null);
                setDeviceConflict(false);
                setPasswordCompromised(false);
                firebaseService.stopTokenRefresh();
                firebaseService.stopDeviceConflictListener();
            }
            setLoading(false);
        });

        return () => {
            unsubscribe();
            firebaseService.stopDeviceConflictListener();
        };
    }, []);

    const signin = useCallback(async (credentials) => {
        try {
            const result = await firebaseService.login(credentials.email, credentials.password);
            setUser(result.user);
            setToken(result.token);
            return result;
        } catch (error) {
            if (error.message === 'DEVICE_CONFLICT') {
                throw { type: 'DEVICE_CONFLICT', message: 'You are logged in from another device. Please login again.' };
            }
            throw error;
        }
    }, []);

    const signup = useCallback(async (userData) => {
        const result = await firebaseService.register(userData.email, userData.password, userData.displayName);
        setUser(result.user);
        setToken(result.token);
        return result;
    }, []);

    const signout = useCallback(async () => {
        await firebaseService.logout();
        setUser(null);
        setToken(null);
        setDeviceConflict(false);
        setPasswordCompromised(false);
        firebaseService.stopDeviceConflictListener();
    }, []);

    const handleDeviceConflictVerify = useCallback(async () => {
        // Re-authenticate and update device ID
        if (user && isFirebaseConfigured) {
            const deviceId = firebaseService.getDeviceId();
            const userDocRef = doc(db, 'users', user.uid);
            await updateDoc(userDocRef, {
                lastDeviceId: deviceId,
                lastTokenRefresh: serverTimestamp(),
                lastActiveAt: serverTimestamp(),
            });
            setDeviceConflict(false);
            setPasswordCompromised(true);
        }
    }, [user]);

    const clearAllData = useCallback(() => {
        // Only clear authentication-related data, preserve user preferences
        const themeStorage = localStorage.getItem('theme-storage');
        const uiStorage = localStorage.getItem('ui-storage');
        const loginEmail = localStorage.getItem('login_email');
        
        // Clear only authentication-related keys (not Firebase's internal storage)
        localStorage.removeItem('firebase_access_token');
        localStorage.removeItem('device_id');
        
        // Restore user preferences and form data
        if (themeStorage) {
            localStorage.setItem('theme-storage', themeStorage);
        }
        if (uiStorage) {
            localStorage.setItem('ui-storage', uiStorage);
        }
        if (loginEmail) {
            localStorage.setItem('login_email', loginEmail);
        }
        
        // Clear auth state (Firebase auth will persist separately)
        setUser(null);
        setToken(null);
        setDeviceConflict(false);
        setPasswordCompromised(false);
        firebaseService.stopTokenRefresh();
        firebaseService.stopDeviceConflictListener();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                signin,
                signup,
                signout,
                loading,
                setUser,
                setToken,
                deviceConflict,
                setDeviceConflict,
                handleDeviceConflictVerify,
                passwordCompromised,
                setPasswordCompromised,
                clearAllData,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
