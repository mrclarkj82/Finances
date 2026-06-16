"use client";

import { useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { firebaseProjectId } from "@/lib/firebase";

export default function SettingsPage() {
  const { user, allowedUserEmail, logout } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleLogout = async () => {
    setIsSigningOut(true);
    await logout();
    setIsSigningOut(false);
  };

  return (
    <>
      <PageHeader title="Settings" description="Personal app configuration." />

      <section className="settings-panel">
        <dl>
          <div>
            <dt>Signed-in email</dt>
            <dd>{user?.email}</dd>
          </div>
          <div>
            <dt>Firebase project ID</dt>
            <dd>{firebaseProjectId}</dd>
          </div>
          <div>
            <dt>Allowed user email</dt>
            <dd>{allowedUserEmail}</dd>
          </div>
          <div>
            <dt>App mode</dt>
            <dd>Personal use only</dd>
          </div>
          <div>
            <dt>Future Plaid connection status</dt>
            <dd>Not connected in Phase 1</dd>
          </div>
        </dl>

        <button className="primary-button" disabled={isSigningOut} onClick={handleLogout}>
          {isSigningOut ? "Signing out..." : "Sign out"}
        </button>
      </section>
    </>
  );
}
