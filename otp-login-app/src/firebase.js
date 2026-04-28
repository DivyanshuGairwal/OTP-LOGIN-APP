import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyABqMYkeOwSDR9cnj19qs6xxT1eH2xCqxw",
  authDomain: "otp-login-app-6d03b.firebaseapp.com",
  projectId: "otp-login-app-6d03b",
  storageBucket: "otp-login-app-6d03b.firebasestorage.app",
  messagingSenderId: "916580619360",
  appId: "1:916580619360:web:04a72b74c6f1741ba8df05"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);