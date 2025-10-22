//Scripts oficiales:
//https://firebase.google.com/docs/web/modular-upgrade?utm_source=chatgpt.com&hl=es-419


const firebaseConfig = {
    apiKey: "TU_API_KEY",
    authDomain: "TU_AUTH_DOMAIN",
    projectId: "TU_PROJECT_ID",
    storageBucket: "TU_STORAGE_BUCKET",
    messagingSenderId: "TU_MESSAGING_SENDER_ID",
    appId: "TU_APP_ID"
};

// Initialize Firebase
 const firebaseApp = firebase.initializeApp(firebaseConfig);

  // Referencias a Auth y Firestore
const auth = firebaseApp.auth();
const db = firebaseApp.firestore();

// Probar en consola
console.log("Auth:", auth);
console.log("DB:", db);