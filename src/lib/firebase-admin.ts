import admin from "firebase-admin";
import serviceAccount from "./keys/service-account.json";  // correct path

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount as admin.ServiceAccount), 
      projectId: "studio-6978927289-1b508",
      storageBucket: "studio-6978927289-1b508.appspot.com",
    });
    console.log("Admin initialized with project:", admin.app().options.projectId);
  } catch (error: any) {
    console.error("Firebase Admin SDK initialization error:", error);
    throw new Error(`Failed to initialize Firebase Admin SDK: ${error.message}`);
  }
}

const db = admin.firestore();
const auth = admin.auth();
const bucket = admin.storage().bucket();

export { admin, db, auth, bucket };
