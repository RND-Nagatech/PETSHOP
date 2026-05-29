/*
  Firebase Messaging Service Worker (public/firebase-messaging-sw.js)
  - Replace the firebase config below with your web app config if you prefer
  - This SW runs at the root and handles background messages
*/

importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-messaging-compat.js');

// TODO: replace with your web app config from Firebase console
firebase.initializeApp({
    apiKey: 'AIzaSyDf4IQI5cu4BXr6llxxdUT8yLUC9afmCZ0',
    authDomain: 'petshop-6b2e6.firebaseapp.com',
    projectId: 'petshop-6b2e6',
    storageBucket: 'petshop-6b2e6.appspot.com',
    messagingSenderId: '1037020497120',
    appId: '1:1037020497120:web:4721fa68040195d0c0fc85',
    measurementId: 'G-130BHLTLDH',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    const notification = payload.notification || {};
    const title = notification.title || 'PawCare';
    const options = {
        body: notification.body || '',
        icon: '/favicon.ico',
        data: payload.data || {},
    };
    self.registration.showNotification(title, options);
});
