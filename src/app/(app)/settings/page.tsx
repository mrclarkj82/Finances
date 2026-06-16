"use client";

import { useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/context/AuthContext";
import {
  firebaseProjectId,
  isAllowedUserEmailConfigured,
  isAppCheckSiteKeyConfigured,
} from "@/lib/env";

export default function SettingsPage() {
  const { user, allowedUserEmail, isAllowedUser, logout } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const warnings = [
    !isAllowedUserEmailConfigured
      ? "Allowed user email is missing. No account should be allowed into protected pages."
      : null,
    !isAppCheckSiteKeyConfigured
      ? "App Check site key is not configured. Keep enforcement off until this is set and verified."
      : null,
    user && !isAllowedUser
      ? "This signed-in account is not allowed. Sign out before continuing."
      : null,
  ].filter((warning): warning is string => Boolean(warning));

  const handleLogout = async () => {
    setIsSigningOut(true);
    await logout();
    setIsSigningOut(false);
  };

  return (
    <>
      <PageHeader title="Settings" description="Personal app configuration." />

      <section className="settings-panel">
        <div className="security-status-heading">
          <div>
            <p className="eyebrow">Security Status</p>
            <h2>Live-site hardening</h2>
          </div>
          <span className="status-badge">Personal use only</span>
        </div>

        {warnings.length > 0 ? (
          <div className="warning-stack" aria-label="Security warnings">
            {warnings.map((warning) => (
              <p className="warning-card" key={warning}>
                {warning}
              </p>
            ))}
          </div>
        ) : null}

        <dl>
          <div>
            <dt>Auth status</dt>
            <dd>{user ? "Signed in" : "Signed out"}</dd>
          </div>
          <div>
            <dt>Signed-in email</dt>
            <dd>{user?.email ?? "Not signed in"}</dd>
          </div>
          <div>
            <dt>Firebase project ID</dt>
            <dd>{firebaseProjectId}</dd>
          </div>
          <div>
            <dt>Allowed email configured</dt>
            <dd>{isAllowedUserEmailConfigured ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>Current user is allowed</dt>
            <dd>{isAllowedUser ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>Allowed email</dt>
            <dd>{allowedUserEmail || "Missing"}</dd>
          </div>
          <div>
            <dt>App Check site key configured</dt>
            <dd>{isAppCheckSiteKeyConfigured ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>App mode</dt>
            <dd>Personal use only</dd>
          </div>
          <div>
            <dt>Firestore rules reminder</dt>
            <dd>Deploy strict rules before adding financial data</dd>
          </div>
          <div>
            <dt>Plaid status</dt>
            <dd>Not connected - planned for Phase 2</dd>
          </div>
          <div>
            <dt>OpenAI status</dt>
            <dd>Not connected - planned for later phase</dd>
          </div>
        </dl>

        <button className="primary-button" disabled={isSigningOut} onClick={handleLogout}>
          {isSigningOut ? "Signing out..." : "Sign out"}
        </button>
      </section>
    </>
  );
}
