const publicEnv = {
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  NEXT_PUBLIC_ALLOWED_USER_EMAIL: process.env.NEXT_PUBLIC_ALLOWED_USER_EMAIL,
  NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY:
    process.env.NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY,
} as const;

type PublicEnvKey = keyof typeof publicEnv;

const requiredFirebaseEnvKeys = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
] as const satisfies PublicEnvKey[];

const missingFirebaseEnvKeys = requiredFirebaseEnvKeys.filter((key) => !publicEnv[key]);

if (missingFirebaseEnvKeys.length > 0) {
  throw new Error(
    `Missing required Firebase public environment variable(s): ${missingFirebaseEnvKeys.join(
      ", ",
    )}. Copy .env.local.example to .env.local and fill in the Firebase web app values.`,
  );
}

const readRequiredEnv = (key: (typeof requiredFirebaseEnvKeys)[number]): string =>
  publicEnv[key] as string;

const readOptionalEnv = (key: PublicEnvKey): string => publicEnv[key]?.trim() ?? "";

export const firebaseConfig = {
  apiKey: readRequiredEnv("NEXT_PUBLIC_FIREBASE_API_KEY"),
  authDomain: readRequiredEnv("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"),
  projectId: readRequiredEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID"),
  storageBucket: readRequiredEnv("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: readRequiredEnv("NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"),
  appId: readRequiredEnv("NEXT_PUBLIC_FIREBASE_APP_ID"),
};

export const firebaseProjectId = firebaseConfig.projectId;
export const allowedUserEmail = readOptionalEnv("NEXT_PUBLIC_ALLOWED_USER_EMAIL");
export const appCheckSiteKey = readOptionalEnv("NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY");

export const isAllowedUserEmailConfigured = allowedUserEmail.length > 0;
export const isAppCheckSiteKeyConfigured = appCheckSiteKey.length > 0;
