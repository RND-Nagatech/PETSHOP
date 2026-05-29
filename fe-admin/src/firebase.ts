// Web Firebase / FCM helper
// IMPORTANT: Replace the placeholders below with your Firebase Web app config
// (from Firebase Console -> Project settings -> Your apps -> Add web app)

import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { api } from './services/api';

const firebaseConfig = {
    apiKey: 'AIzaSyDf4IQI5cu4BXr6llxxdUT8yLUC9afmCZ0',
    authDomain: 'petshop-6b2e6.firebaseapp.com',
    projectId: 'petshop-6b2e6',
    storageBucket: 'petshop-6b2e6.appspot.com',
    messagingSenderId: '1037020497120',
    appId: '1:1037020497120:web:4721fa68040195d0c0fc85',
    measurementId: 'G-130BHLTLDH',
};

let _initialized = false;
let _app: any = null;
let _messaging: any = null;

export function initFirebase() {
    if (_initialized) return;
    // debug: expose minimal config used for messaging (apiKey is public)
    // eslint-disable-next-line no-console
    console.log('Initializing Firebase with', {
        projectId: firebaseConfig.projectId,
        messagingSenderId: firebaseConfig.messagingSenderId,
        apiKey: firebaseConfig.apiKey?.slice?.(0, 8) + '...'
    });
    _app = initializeApp(firebaseConfig);
    _messaging = getMessaging(_app);
    _initialized = true;
}

export async function registerFCM(vapidKey: string) {
    if (typeof window === 'undefined' || !('Notification' in window)) return null;

    initFirebase();

    try {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
            console.warn('Notification permission not granted');
            return null;
        }

        // register service worker (should be placed under /public/firebase-messaging-sw.js)
        const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        // ensure the service worker is active before subscribing
        const readyRegistration = await navigator.serviceWorker.ready;
        // eslint-disable-next-line no-console
        console.log('ServiceWorker ready.active:', readyRegistration.active);

        // normalize vapid key (accept URL-safe base64 and PEM formats)
        const normalizeVapidKey = (key: string) => {
            if (!key) return key;
            let k = key.trim();
            // extract base64 from PEM if present
            const pem = k.match(/-----BEGIN PUBLIC KEY-----(.*)-----END PUBLIC KEY-----/s);
            if (pem && pem[1]) k = pem[1].replace(/\s+/g, '');
            // remove surrounding quotes
            k = k.replace(/^"|"$|^'|'$/g, '');
            // URL-safe to standard base64
            k = k.replace(/-/g, '+').replace(/_/g, '/');
            // pad with '='
            while (k.length % 4) k += '=';
            return k;
        };

        const normalizedVapid = normalizeVapidKey(vapidKey);

        // debug info
        // eslint-disable-next-line no-console
        console.log('ServiceWorker registration:', registration);
        // eslint-disable-next-line no-console
        console.log('Normalized VAPID (len):', normalizedVapid?.length);

        // get FCM token for this browser (use ready registration to ensure active SW)
        let token = null;
        try {
            token = await getToken(_messaging, { vapidKey: normalizedVapid, serviceWorkerRegistration: readyRegistration });
        } catch (err1) {
            // eslint-disable-next-line no-console
            console.warn('getToken with registration failed, trying fallback...', err1);
            try {
                token = await getToken(_messaging, { vapidKey: normalizedVapid });
            } catch (err2) {
                // eslint-disable-next-line no-console
                console.error('getToken fallback also failed', err2);
                throw err2;
            }
        }
        // send token to backend tied to current user (if logged in)
        if (token) {
            try {
                await api.post('/devices/register', { token, platform: 'web' });
                // eslint-disable-next-line no-console
                console.log('FCM token sent to backend');
            } catch (e) {
                // eslint-disable-next-line no-console
                console.warn('Failed to send FCM token to backend', e);
            }
        }

        // foreground message handler
        onMessage(_messaging, (payload: any) => {
            console.log('FCM foreground message', payload);
            // you can show an in-app toast here
        });

        console.log('FCM web token:', token);
        return token;
    } catch (err) {
        // eslint-disable-next-line no-console
        console.error('registerFCM failed', err);
        return null;
    }
}
