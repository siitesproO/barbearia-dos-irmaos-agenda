import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getDatabase, type Database } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyCWjY_Hf4yOzxJdl547hNUkYs_HBs4CQeY',
  authDomain: 'barbearia-dos-irmaos.firebaseapp.com',
  projectId: 'barbearia-dos-irmaos',
  storageBucket: 'barbearia-dos-irmaos.firebasestorage.app',
  messagingSenderId: '79893711902',
  appId: '1:79893711902:web:dbc09d41e414617f0df20f',
  measurementId: 'G-JE1M5YKW6Y',
};

const databaseURL = 'https://barbearia-dos-irmaos-default-rtdb.firebaseio.com/';

let app: FirebaseApp;
let db: Database;

try {
  app = initializeApp(firebaseConfig);
  db = getDatabase(app, databaseURL);
} catch {
  // initializeApp throws if called twice in HMR; reuse existing
  app = initializeApp(firebaseConfig, 'secondary');
  db = getDatabase(app, databaseURL);
}

export { db };
