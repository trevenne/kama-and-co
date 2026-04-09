// lib/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDHdZg0fe0fsEuC3z05B_vmaHx31KCTHEc",
  authDomain: "kama-and-co.firebaseapp.com",
  projectId: "kama-and-co",
  storageBucket: "kama-and-co.firebasestorage.app",
  messagingSenderId: "988220206747",
  appId: "1:988220206747:web:7810f6365a7688aea1e03e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export what we need
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;