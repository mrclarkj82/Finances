"use client";

import { useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { isAllowedUserEmailConfigured } from "@/lib/env";

export function AccessDenied() {
  const { user, allowedUserEmail, logout } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleLogout = async () => {
    setIsSigningOut(true);
    await logout();
    setIsSigningOut(false);
  };

  return (
    <main className="full-page-status">
      <section className="status-panel denied-panel">
        <p className="eyebrow">Access denied</p>
        <h1>This Google account is not allowed.</h1>
        <p>
          Signed in as <strong>{user?.email ?? "unknown account"}</strong>. This
          personal app only allows{" "}
          <strong>
            {isAllowedUserEmailConfigured ? allowedUserEmail : "no configured account"}
          </strong>
          .
        </p>
        <button className="primary-button" onClick={handleLogout} disabled={isSigningOut}>
          {isSigningOut ? "Signing out..." : "Sign out"}
        </button>
      </section>
    </main>
  );
}
