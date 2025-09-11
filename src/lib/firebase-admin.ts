
import admin from 'firebase-admin';

// Check if the app is already initialized to prevent initialization errors
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      storageBucket: "studio-6978927289-1b508.appspot.com",
    });
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('Firebase Admin SDK initialization error:', error);
  }
}

export { admin };
