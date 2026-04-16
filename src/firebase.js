import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAozSMcvA688KqP0eIgtEEu3_sQfk0lsqc",
  authDomain: "sedi-7f615.firebaseapp.com",
  projectId: "sedi-7f615",
  storageBucket: "sedi-7f615.firebasestorage.app",
  messagingSenderId: "516888593218",
  appId: "1:516888593218:web:f9ec3d2808593d0aedbedb"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
