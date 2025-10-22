
const firebaseConfig = {
  apiKey: "AIzaSyC7eqgoDR_g-6K90MzLXewFl0ZZhZ09MkI",
  authDomain: "mi-red-social-1253f.firebaseapp.com",
  projectId: "mi-red-social-1253f",
  storageBucket: "mi-red-social-1253f.firebasestorage.app",
  messagingSenderId: "599310648107",
  appId: "1:599310648107:web:5cac646e214b90aac2fb6e"
};

// Initialize Firebase
 const firebaseApp = firebase.initializeApp(firebaseConfig);

// Referencias a Auth y Firestore
const auth = firebaseApp.auth();
const db = firebaseApp.firestore();

// “Cuando usamos Firebase con scripts, el navegador crea un objeto global llamado firebase, que contiene todas las herramientas.

// Luego, con firebase.initializeApp(firebaseConfig) creamos nuestra aplicación y la guardamos en firebaseApp.
// Desde esa app sacamos las herramientas que queremos usar, por ejemplo auth y db.

// Como estamos usando scripts normales, esas variables (auth, db) se guardan de forma global, y por eso podemos usarlas en otros archivos, como auth.js.

// En proyectos más grandes se suele modularizar, pero aquí lo hacemos así para mantenerlo simple y claro.”