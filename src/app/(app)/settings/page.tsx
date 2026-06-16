"use client";

import { useEffect, useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/context/AuthContext";
import {
  fetchBackendStatus,
  runBackendHealthCheck,
  type BackendStatus,
  type HealthCheckResult,
} from "@/lib/backendFunctions";
import {
  firebaseProjectId,
  isAllowedUserEmailConfigured,
  isAppCheckSiteKeyConfigured,
} from "@/lib/env";

export default function SettingsPage() {
  const { user, allowedUserEmail, isAllowedUser, logout } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [backendStatus, setBackendStatus] = useState<BackendStatus | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [isLoadingBackendStatus, setIsLoadingBackendStatus] = useState(false);
  const [healthCheckResult, setHealthCheckResult] = useState<HealthCheckResult | null>(null);
  const [isRunningHealthCheck, setIsRunningHealthCheck] = useState(false);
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

  const refreshBackendStatus = async () => {
    if (!user || !isAllowedUser) {
      setBackendStatus(null);
      setBackendError(null);
      return;
    }

    setIsLoadingBackendStatus(true);
    setBackendError(null);

    try {
      const status = await fetchBackendStatus();
      setBackendStatus(status);
    } catch {
      setBackendStatus(null);
      setBackendError("Backend functions are not reachable for this signed-in account.");
    } finally {
      setIsLoadingBackendStatus(false);
    }
  };

  useEffect(() => {
    if (!user || !isAllowedUser) {
      return;
    }

    let isCurrent = true;

    const loadBackendStatus = async () => {
      setIsLoadingBackendStatus(true);
      setBackendError(null);

      try {
        const status = await fetchBackendStatus();

        if (isCurrent) {
          setBackendStatus(status);
        }
      } catch {
        if (isCurrent) {
          setBackendStatus(null);
          setBackendError("Backend functions are not reachable for this signed-in account.");
        }
      } finally {
        if (isCurrent) {
          setIsLoadingBackendStatus(false);
        }
      }
    };

    void loadBackendStatus();

    return () => {
      isCurrent = false;
    };
  }, [isAllowedUser, user]);

  const handleHealthCheck = async () => {
    setIsRunningHealthCheck(true);
    setBackendError(null);

    try {
      const result = await runBackendHealthCheck();
      setHealthCheckResult(result);
      await refreshBackendStatus();
    } catch {
      setHealthCheckResult(null);
      setBackendError("Health check failed for this signed-in account.");
    } finally {
      setIsRunningHealthCheck(false);
    }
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
            <dd>Not connected - planned for a future phase</dd>
          </div>
          <div>
            <dt>OpenAI status</dt>
            <dd>Not connected - optional later, not core</dd>
          </div>
        </dl>

        <button className="primary-button" disabled={isSigningOut} onClick={handleLogout}>
          {isSigningOut ? "Signing out..." : "Sign out"}
        </button>
      </section>

      <section className="settings-panel">
        <div className="security-status-heading">
          <div>
            <p className="eyebrow">Backend Status</p>
            <h2>Firebase Functions</h2>
          </div>
          <span className="status-badge">{backendStatus?.ok ? "Reachable" : "Not verified"}</span>
        </div>

        {backendError ? <p className="warning-card">{backendError}</p> : null}

        <dl>
          <div>
            <dt>Backend reachable</dt>
            <dd>{isLoadingBackendStatus ? "Checking..." : backendStatus?.ok ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>App mode</dt>
            <dd>{backendStatus?.appMode === "personal" ? "Personal" : "Unknown"}</dd>
          </div>
          <div>
            <dt>Allowed user configured</dt>
            <dd>{backendStatus?.allowedUserEmailConfigured ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>Default debt-free months</dt>
            <dd>{backendStatus?.defaultDebtFreeMonths ?? "Unknown"}</dd>
          </div>
          <div>
            <dt>Plaid enabled</dt>
            <dd>{backendStatus?.plaidEnabled ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>OpenAI enabled</dt>
            <dd>{backendStatus?.openAiEnabled ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>AI assistant enabled</dt>
            <dd>{backendStatus?.aiAssistantEnabled ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>Last backend timestamp</dt>
            <dd>{backendStatus?.timestamp ?? healthCheckResult?.timestamp ?? "Not available"}</dd>
          </div>
        </dl>

        <div className="button-row">
          <button
            className="primary-button"
            disabled={!user || !isAllowedUser || isRunningHealthCheck}
            onClick={handleHealthCheck}
          >
            {isRunningHealthCheck ? "Checking..." : "Run health check"}
          </button>
          <button
            className="secondary-button"
            disabled={!user || !isAllowedUser || isLoadingBackendStatus}
            onClick={refreshBackendStatus}
          >
            Refresh status
          </button>
        </div>
      </section>
    </>
  );
}
