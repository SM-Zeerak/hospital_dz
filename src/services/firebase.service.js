// Firebase authentication service with secure token management

import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    onAuthStateChanged,
    getIdToken,
    updateProfile,
    sendEmailVerification,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@configs/firebase';

// Check if Firebase is configured
const isFirebaseConfigured = auth !== null && db !== null;

if (!isFirebaseConfigured) {
    console.warn('Firebase is not configured. Authentication features will not work until Firebase credentials are added to .env file.');
}

const TOKEN_STORAGE_KEY = 'firebase_access_token';
const DEVICE_ID_KEY = 'device_id';
const TOKEN_REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

let tokenRefreshTimer = null;
let currentDeviceId = null;
let deviceConflictListener = null;

const generateDeviceId = () => {
    return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

const getDeviceId = () => {
    if (!currentDeviceId) {
        const stored = localStorage.getItem(DEVICE_ID_KEY);
        if (stored) {
            currentDeviceId = stored;
        } else {
            currentDeviceId = generateDeviceId();
            localStorage.setItem(DEVICE_ID_KEY, currentDeviceId);
        }
    }
    return currentDeviceId;
};

const startTokenRefresh = (user, onTokenUpdate, onDeviceConflict) => {
    if (tokenRefreshTimer) {
        clearInterval(tokenRefreshTimer);
    }

    const refreshToken = async () => {
        try {
            const token = await getIdToken(user, true);
            const deviceId = getDeviceId();

            const userDocRef = doc(db, 'users', user.uid);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
                const userData = userDoc.data();
                const lastDeviceId = userData.lastDeviceId;
                const lastTokenRefresh = userData.lastTokenRefresh?.toMillis() || 0;

                if (lastDeviceId && lastDeviceId !== deviceId) {
                    const timeSinceLastRefresh = Date.now() - lastTokenRefresh;
                    if (timeSinceLastRefresh < TOKEN_REFRESH_INTERVAL) {
                        onDeviceConflict();
                        return;
                    }
                }

                await updateDoc(userDocRef, {
                    lastDeviceId: deviceId,
                    lastTokenRefresh: serverTimestamp(),
                    lastActiveAt: serverTimestamp(),
                });
            }

            localStorage.setItem(TOKEN_STORAGE_KEY, token);
            onTokenUpdate(token);
        } catch (error) {
            console.error('Token refresh error:', error);
        }
    };

    refreshToken();
    tokenRefreshTimer = setInterval(refreshToken, TOKEN_REFRESH_INTERVAL);
};

const stopTokenRefresh = () => {
    if (tokenRefreshTimer) {
        clearInterval(tokenRefreshTimer);
        tokenRefreshTimer = null;
    }
};

export const firebaseService = {
    login: async (email, password) => {
        if (!isFirebaseConfigured) {
            throw new Error('Firebase is not configured. Please add Firebase credentials to your .env file.');
        }
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const token = await getIdToken(userCredential.user);
        const deviceId = getDeviceId();

        const userDocRef = doc(db, 'users', userCredential.user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            const userData = userDoc.data();
            const lastDeviceId = userData.lastDeviceId;

            if (lastDeviceId && lastDeviceId !== deviceId) {
                const lastTokenRefresh = userData.lastTokenRefresh?.toMillis() || 0;
                const timeSinceLastRefresh = Date.now() - lastTokenRefresh;

                if (timeSinceLastRefresh < TOKEN_REFRESH_INTERVAL) {
                    throw new Error('DEVICE_CONFLICT');
                }
            }
        }

        await setDoc(
            userDocRef,
            {
                email: userCredential.user.email,
                displayName: userCredential.user.displayName,
                lastDeviceId: deviceId,
                lastTokenRefresh: serverTimestamp(),
                lastActiveAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            },
            { merge: true }
        );

        localStorage.setItem(TOKEN_STORAGE_KEY, token);
        return {
            user: {
                uid: userCredential.user.uid,
                email: userCredential.user.email,
                displayName: userCredential.user.displayName,
                emailVerified: userCredential.user.emailVerified,
            },
            token,
        };
    },

    register: async (email, password, displayName) => {
        if (!isFirebaseConfigured) {
            throw new Error('Firebase is not configured. Please add Firebase credentials to your .env file.');
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const deviceId = getDeviceId();

        if (displayName) {
            await updateProfile(userCredential.user, { displayName });
        }

        await sendEmailVerification(userCredential.user);

        const token = await getIdToken(userCredential.user);

        const userDocRef = doc(db, 'users', userCredential.user.uid);
        await setDoc(userDocRef, {
            email: userCredential.user.email,
            displayName: displayName || userCredential.user.displayName,
            lastDeviceId: deviceId,
            lastTokenRefresh: serverTimestamp(),
            lastActiveAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        localStorage.setItem(TOKEN_STORAGE_KEY, token);
        return {
            user: {
                uid: userCredential.user.uid,
                email: userCredential.user.email,
                displayName: displayName || userCredential.user.displayName,
                emailVerified: false,
            },
            token,
        };
    },

    logout: async () => {
        stopTokenRefresh();
        if (!isFirebaseConfigured) {
            return;
        }
        await signOut(auth);
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(DEVICE_ID_KEY);
        currentDeviceId = null;
    },

    resetPassword: async (email) => {
        if (!isFirebaseConfigured) {
            throw new Error('Firebase is not configured. Please add Firebase credentials to your .env file.');
        }
        await sendPasswordResetEmail(auth, email);
    },

    getCurrentUser: () => {
        if (!isFirebaseConfigured) {
            return null;
        }
        return auth.currentUser;
    },

    onAuthStateChange: (callback) => {
        if (!isFirebaseConfigured) {
            // Return a no-op unsubscribe function if Firebase is not configured
            callback(null);
            return () => {};
        }
        return onAuthStateChanged(auth, callback);
    },

    getIdToken: async (forceRefresh = false) => {
        if (!isFirebaseConfigured || !auth.currentUser) {
            return null;
        }
        return await getIdToken(auth.currentUser, forceRefresh);
    },

    startTokenRefresh: (user, onTokenUpdate, onDeviceConflict) => {
        if (!isFirebaseConfigured) {
            return;
        }
        startTokenRefresh(user, onTokenUpdate, onDeviceConflict);
    },

    stopTokenRefresh: () => {
        stopTokenRefresh();
    },

    getStoredToken: () => {
        return localStorage.getItem(TOKEN_STORAGE_KEY);
    },

    startDeviceConflictListener: (userId, onConflict) => {
        if (!isFirebaseConfigured) {
            return;
        }
        if (deviceConflictListener) {
            deviceConflictListener();
        }

        const userDocRef = doc(db, 'users', userId);
        deviceConflictListener = onSnapshot(
            userDocRef,
            (docSnap) => {
                if (docSnap.exists()) {
                    const userData = docSnap.data();
                    const lastDeviceId = userData.lastDeviceId;
                    const currentDeviceId = getDeviceId();
                    const lastTokenRefresh = userData.lastTokenRefresh?.toMillis() || 0;

                    if (lastDeviceId && lastDeviceId !== currentDeviceId) {
                        const timeSinceLastRefresh = Date.now() - lastTokenRefresh;
                        if (timeSinceLastRefresh < TOKEN_REFRESH_INTERVAL) {
                            onConflict();
                        }
                    }
                }
            },
            (error) => {
                console.error('Device conflict listener error:', error);
            }
        );
    },

    stopDeviceConflictListener: () => {
        if (deviceConflictListener) {
            deviceConflictListener();
            deviceConflictListener = null;
        }
    },

    verifyPassword: async (email, password) => {
        if (!isFirebaseConfigured) {
            throw new Error('Firebase is not configured. Please add Firebase credentials to your .env file.');
        }
        try {
            await signInWithEmailAndPassword(auth, email, password);
            return true;
        } catch (error) {
            return false;
        }
    },

    getDeviceId: () => {
        return getDeviceId();
    },
};

