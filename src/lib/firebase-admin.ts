
import admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      storageBucket: "studio-6978927289-1b508.appspot.com",
    });
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('Firebase Admin SDK initialization error:', error);
    // We can throw the error here to make sure we don't proceed with a faulty admin instance.
    throw new Error('Failed to initialize Firebase Admin SDK.');
  }
}

export { admin };
