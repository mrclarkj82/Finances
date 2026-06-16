"use client";

import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { createOrUpdateUserProfile } from "@/lib/firestore";
import { allowedUserEmail, auth } from "@/lib/firebase";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  isAllowedUser: boolean;
  allowedUserEmail: string;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const normalizeEmail = (email: string | null | undefined): string =>
  email?.trim().toLowerCase() ?? "";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const syncedProfileUidRef = useRef<string | null>(null);

  const isAllowedUser = useMemo(() => {
    return normalizeEmail(user?.email) === normalizeEmail(allowedUserEmail);
  }, [user]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setLoading(false);
        setError(null);

        if (!nextUser) {
          syncedProfileUidRef.current = null;
        }
      },
      () => {
        setError("Unable to read the current sign-in session.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user || !isAllowedUser || syncedProfileUidRef.current === user.uid) {
      return;
    }

    let isCurrent = true;

    createOrUpdateUserProfile(user)
      .then(() => {
        if (isCurrent) {
          syncedProfileUidRef.current = user.uid;
        }
      })
      .catch(() => {
        if (isCurrent) {
          setError("Signed in, but the Firestore profile could not be updated.");
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [isAllowedUser, user]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);
  }, []);

  const logout = useCallback(async () => {
    syncedProfileUidRef.current = null;
    await signOut(auth);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAllowedUser,
      allowedUserEmail,
      error,
      signInWithGoogle,
      logout,
    }),
    [error, isAllowedUser, loading, logout, signInWithGoogle, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
}
