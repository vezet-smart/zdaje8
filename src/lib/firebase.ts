// Konfiguracja Firebase dla aplikacji webowej. Te wartości są publiczne:
// bezpieczeństwo danych zapewniają reguły Firestore i logowanie, a nie ukrywanie tych kluczy.
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyAe-G9u4K4gayFQ__Sw41kYc1GlaM2nOLM',
  authDomain: 'zdaje8.firebaseapp.com',
  projectId: 'zdaje8',
  storageBucket: 'zdaje8.firebasestorage.app',
  messagingSenderId: '80301122809',
  appId: '1:80301122809:web:2553811dabc7f71a20ee28',
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
