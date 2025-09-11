
import admin from 'firebase-admin';

// In a managed environment like Firebase Hosting or Cloud Functions (and Firebase Studio),
// the SDK is automatically configured with the project's details.
// We only need to ensure it's initialized just once.
if (!admin.apps.length) {
  try {
    admin.initializeApp({
        storageBucket: "studio-6978927289-1b508.appspot.com",
    });
  } catch (error: any) {
    console.error('Firebase Admin SDK initialization error:', error);
    // Throwing an error here is important so we don't use a faulty admin instance.
    throw new Error(`Failed to initialize Firebase Admin SDK: ${error.message}`);
  }
}

// Export the initialized admin instance.
export { admin };
