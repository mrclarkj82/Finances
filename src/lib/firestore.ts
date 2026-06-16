import type { User } from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  type FieldValue,
  type Timestamp,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

export type UserProfile = {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  personalUseOnly: true;
};

type UserProfileWrite = Omit<UserProfile, "createdAt" | "updatedAt"> & {
  createdAt?: FieldValue;
  updatedAt: FieldValue;
};

export async function createOrUpdateUserProfile(user: User): Promise<void> {
  if (!user.email) {
    throw new Error("Cannot create a profile for a Google account without an email.");
  }

  const profileRef = doc(db, "users", user.uid);
  const existingProfile = await getDoc(profileRef);
  const profile: UserProfileWrite = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    updatedAt: serverTimestamp(),
    personalUseOnly: true,
  };

  if (!existingProfile.exists()) {
    profile.createdAt = serverTimestamp();
  }

  await setDoc(profileRef, profile, { merge: true });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const profileRef = doc(db, "users", uid);
  const profileSnapshot = await getDoc(profileRef);

  if (!profileSnapshot.exists()) {
    return null;
  }

  const data = profileSnapshot.data() as Omit<UserProfile, "uid"> & { uid?: string };

  return {
    uid: data.uid ?? uid,
    email: data.email,
    displayName: data.displayName,
    photoURL: data.photoURL,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    personalUseOnly: data.personalUseOnly,
  };
}
