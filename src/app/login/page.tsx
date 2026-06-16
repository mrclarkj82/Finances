"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AccessDenied } from "@/components/AccessDenied";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, isAllowedUser, signInWithGoogle, error } = useAuth();
  const [signInError, setSignInError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!loading && user && isAllowedUser) {
      router.replace("/dashboard");
    }
  }, [isAllowedUser, loading, router, user]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setSignInError(null);

    try {
      await signInWithGoogle();
    } catch (signInFailure) {
      const message =
        signInFailure instanceof Error ? signInFailure.message : "Google sign-in failed.";
      setSignInError(message);
    } finally {
      setIsSigningIn(false);
    }
  };

  if (loading) {
    return <LoadingScreen message="Preparing sign-in..." />;
  }

  if (user && !isAllowedUser) {
    return <AccessDenied />;
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <p className="eyebrow">Personal use only</p>
        <h1>Finances</h1>
        <p className="auth-copy">
          Sign in with the Google account configured for this private dashboard.
        </p>
        <button className="primary-button wide-button" disabled={isSigningIn} onClick={handleSignIn}>
          {isSigningIn ? "Opening Google..." : "Sign in with Google"}
        </button>
        {signInError || error ? <p className="form-error">{signInError ?? error}</p> : null}
      </section>
    </main>
  );
}
