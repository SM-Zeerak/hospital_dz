// Firebase configuration and initialization

import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { ENV } from './env';

// Check if Firebase is configured
const isFirebaseConfigured = ENV.FIREBASE_API_KEY && ENV.FIREBASE_API_KEY.trim() !== '';

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
    const firebaseConfig = {
        apiKey: ENV.FIREBASE_API_KEY,
        authDomain: ENV.FIREBASE_AUTH_DOMAIN,
        projectId: ENV.FIREBASE_PROJECT_ID,
        storageBucket: ENV.FIREBASE_STORAGE_BUCKET,
        messagingSenderId: ENV.FIREBASE_MESSAGING_SENDER_ID,
        appId: ENV.FIREBASE_APP_ID,
        measurementId: ENV.FIREBASE_MEASUREMENT_ID,
    };

    try {
        app = initializeApp(firebaseConfig);
        auth = getAuth(app);

        // Set persistence to local storage (persists across page refreshes)
        // This ensures Firebase auth state persists even after page refresh
        setPersistence(auth, browserLocalPersistence).catch((error) => {
            console.error('Firebase persistence error:', error);
        });

        db = getFirestore(app);

        if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true') {
            connectAuthEmulator(auth, 'http://localhost:9099');
            connectFirestoreEmulator(db, 'localhost', 8080);
        }
    } catch (error) {
        console.warn('Firebase initialization error:', error);
        console.warn('Firebase is not configured. Please add Firebase credentials to your .env file.');
    }
} else {
    console.warn('Firebase is not configured. Please add VITE_FIREBASE_API_KEY and other Firebase credentials to your .env file.');
}

export { auth, db };
export default app;

