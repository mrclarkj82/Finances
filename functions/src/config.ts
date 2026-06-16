import { failedPrecondition } from "./errors";

export type BackendConfig = {
  allowedUserEmail: string;
  appMode: "personal";
  defaultDebtFreeMonths: number;
};

export function normalizeEmail(email: string | null | undefined): string {
  return email?.trim().toLowerCase() ?? "";
}

function parsePositiveInteger(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
}

export function getBackendConfig(): BackendConfig {
  const allowedUserEmail = normalizeEmail(process.env.ALLOWED_USER_EMAIL);
  const appMode = process.env.APP_MODE?.trim() || "personal";

  if (!allowedUserEmail) {
    throw failedPrecondition("Backend allowed user email is not configured.");
  }

  if (appMode !== "personal") {
    throw failedPrecondition("Backend app mode is not configured for personal use.");
  }

  return {
    allowedUserEmail,
    appMode,
    defaultDebtFreeMonths: parsePositiveInteger(process.env.DEFAULT_DEBT_FREE_MONTHS, 24),
  };
}

export function isAllowedUserEmailConfigured(): boolean {
  return normalizeEmail(process.env.ALLOWED_USER_EMAIL).length > 0;
}

export function getSafeBackendStatusConfig(): Omit<BackendConfig, "allowedUserEmail"> & {
  allowedUserEmailConfigured: boolean;
} {
  const config = getBackendConfig();

  return {
    allowedUserEmailConfigured: true,
    appMode: config.appMode,
    defaultDebtFreeMonths: config.defaultDebtFreeMonths,
  };
}
