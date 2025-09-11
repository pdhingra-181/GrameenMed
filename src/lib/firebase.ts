import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCL_9QrwTBBRECFaojlVdio2jCo7INW3QI",
  authDomain: "studio-6978927289-1b508.firebaseapp.com",
  projectId: "studio-6978927289-1b508",
  storageBucket: "studio-6978927289-1b508.appspot.com",
  messagingSenderId: "349273472489",
  appId: "1:349273472489:web:27e29238529cc1e76edf78"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const storage = getStorage(app);
const db = getFirestore(app);

export { app, auth, storage, db };
