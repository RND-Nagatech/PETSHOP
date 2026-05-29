import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'sonner';
import './index.css';
import { registerFCM } from './firebase';
import { queryClient } from './app/query-client';
import { router } from './routes/app-router';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" closeButton />
    </QueryClientProvider>
  </React.StrictMode>,
);

// Register FCM for web (replace VAPID key)
// NOTE: replace the string below with your Firebase Web Push (VAPID) public key
registerFCM('BJb_k1qfdgF5T01g2koD7ZEaxppVTJ1ipP0hdjbtMxbAfwIWqjUXZWrASh1BAwdrbjFsnH1Qldk0ckvybfFsGUA').then((token) => {
  // eslint-disable-next-line no-console
  console.log('registered web FCM token', token);
});
