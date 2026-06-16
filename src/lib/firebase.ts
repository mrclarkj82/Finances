import { getApp, getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

import { initializeOptionalAppCheck } from "@/lib/appCheck";
import {
  allowedUserEmail,
  firebaseConfig,
  firebaseProjectId,
} from "@/lib/env";

export { allowedUserEmail, firebaseConfig, firebaseProjectId };
const firebaseOptions = firebaseConfig satisfies FirebaseOptions;

// Future backend-only secrets such as Plaid or OpenAI keys must not be added here.
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseOptions);

// App Check enforcement is a Firebase Console setting. Enable enforcement only
// after the live site shows valid App Check traffic in monitoring mode.
initializeOptionalAppCheck(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
