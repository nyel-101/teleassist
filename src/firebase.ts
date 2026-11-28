import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD2uzZMexiPXyvTDJYzh1wLEU8EOJ038HA",
  authDomain: "teleassist-8389f.firebaseapp.com",
  projectId: "teleassist-8389f",
  storageBucket: "teleassist-8389f.firebasestorage.app",
  messagingSenderId: "832839165117",
  appId: "1:832839165117:web:3d0eaa586499cd14c183d4",
  measurementId: "G-2WXYEMGLD2",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
