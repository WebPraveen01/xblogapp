import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDhEIl2fk6Mb-v3NWpc2spdQoprg217q6Y",
  authDomain: "xblogapp-160a8.firebaseapp.com",
  projectId: "xblogapp-160a8",
  storageBucket: "xblogapp-160a8.firebasestorage.app",
  messagingSenderId: "978681533989",
  appId: "1:978681533989:web:49c7dcc9887d47d4f0d1cc",
  measurementId: "G-6563JK77RD"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };