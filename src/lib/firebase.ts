import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";

// Same project the existing site and admin panel use, so the catalogue,
// offers and orders stay in one place. These values are publishable.
const firebaseConfig = {
  apiKey: "AIzaSyDdRms3eG0vo90zaKjugB1BrgGJuf1vrfg",
  authDomain: "your-sm-food.firebaseapp.com",
  projectId: "your-sm-food",
  storageBucket: "your-sm-food.firebasestorage.app",
  messagingSenderId: "876854975042",
  appId: "1:876854975042:web:bcc79b10ec442bebfa2bdb",
  measurementId: "G-GJCZ3T6SEC",
};

let app: FirebaseApp | undefined;
let firestore: Firestore | undefined;

export function getDb(): Firestore {
  if (!app) {
    const existing = getApps();
    app = existing.length > 0 ? existing[0]! : initializeApp(firebaseConfig);
  }
  if (!firestore) {
    firestore = getFirestore(app);
  }
  return firestore;
}
