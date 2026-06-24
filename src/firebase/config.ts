import { initializeApp } from 'firebase/app';
import { initializeAuth } from 'firebase/auth';
import { getReactNativePersistence } from 'firebase/auth/react-native'; // Keep this path!
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
const firebaseConfig = {
  apiKey: "AIzaSyCCiiPbXvsgrlhrXdXzDKW8dPMQ2URMgOU",
  authDomain: "al-hikmah-nav.firebaseapp.com",
  projectId: "al-hikmah-nav",
  storageBucket: "al-hikmah-nav.firebasestorage.app",
  messagingSenderId: "536139724544",
  appId: "1:536139724544:web:c664fcf78c40dadb0c65e5"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;