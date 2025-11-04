// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBteUxkhnB-RUyBWP-wlADOFglxvQAp460",
  authDomain: "petbook-404d8.firebaseapp.com",
  projectId: "petbook-404d8",
  storageBucket: "petbook-404d8.firebasestorage.app",
  messagingSenderId: "746090354415",
  appId: "1:746090354415:web:1def3fc7278674c7676d1a",
  measurementId: "G-QC389R4179",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics (solo funciona en el cliente)
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Storage
export const storage = getStorage(app);

export default app;

