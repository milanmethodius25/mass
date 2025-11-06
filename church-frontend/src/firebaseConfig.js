import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDsdAWF64rkfwjk4xW0IImOdBEb-isktbw",
    authDomain: "mass-ignatius.firebaseapp.com",
    projectId: "mass-ignatius",
    storageBucket: "mass-ignatius.firebasestorage.app",
    messagingSenderId: "74636935399",
    appId: "1:74636935399:web:ceb7c4dc31140d439be242"
};

// Initialize Firebase

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
