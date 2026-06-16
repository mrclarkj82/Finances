import type { AllowedUser } from "./authGuard";
import { getBackendConfig } from "./config";
import { adminDb, serverTimestamp } from "./admin";
import type { BackendEventLog, PlanSettings, PlanSettingsUpdate } from "./types";

type UnknownRecord = Record<string, unknown>;
type TimestampLike = {
  toDate: () => Date;
};

const settingsDocumentId = "plan";

function isTimestampLike(value: unknown): value is TimestampLike {
  return (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as TimestampLike).toDate === "function"
  );
}

function toIsoString(value: unknown): string | null {
  if (isTimestampLike(value)) {
    return value.toDate().toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  return null;
}

function coerceNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function coerceBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function getDefaultPlanSettings(): Omit<PlanSettings, "createdAt" | "updatedAt"> {
  const config = getBackendConfig();

  return {
    appMode: "personal",
    defaultDebtFreeMonths: config.defaultDebtFreeMonths,
    monthlyBufferTarget: 0,
    emergencyFundTarget: 0,
    includeSavingsTransfersInCashFlow: false,
    includeCreditCardPaymentsAsDebtPayments: true,
  };
}

function normalizePlanSettings(data: UnknownRecord): PlanSettings {
  const defaults = getDefaultPlanSettings();

  return {
    appMode: "personal",
    defaultDebtFreeMonths: coerceNumber(data.defaultDebtFreeMonths, defaults.defaultDebtFreeMonths),
    monthlyBufferTarget: coerceNumber(data.monthlyBufferTarget, defaults.monthlyBufferTarget),
    emergencyFundTarget: coerceNumber(data.emergencyFundTarget, defaults.emergencyFundTarget),
    includeSavingsTransfersInCashFlow: coerceBoolean(
      data.includeSavingsTransfersInCashFlow,
      defaults.includeSavingsTransfersInCashFlow,
    ),
    includeCreditCardPaymentsAsDebtPayments: coerceBoolean(
      data.includeCreditCardPaymentsAsDebtPayments,
      defaults.includeCreditCardPaymentsAsDebtPayments,
    ),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export function getUserRef(uid: string) {
  if (!uid.trim()) {
    throw new RangeError("uid is required.");
  }

  return adminDb.collection("users").doc(uid);
}

export async function getUserProfile(uid: string): Promise<UnknownRecord | null> {
  const snapshot = await getUserRef(uid).get();

  return snapshot.exists ? (snapshot.data() ?? null) : null;
}

export async function upsertUserProfileForAllowedUser(user: AllowedUser): Promise<void> {
  const userRef = getUserRef(user.uid);
  const snapshot = await userRef.get();
  const payload: UnknownRecord = {
    appMode: "personal",
    email: user.email,
    updatedAt: serverTimestamp(),
  };

  if (!snapshot.exists) {
    payload.createdAt = serverTimestamp();
  }

  await userRef.set(payload, { merge: true });
}

export async function getPlanSettings(uid: string): Promise<PlanSettings> {
  const settingsRef = getUserRef(uid).collection("settings").doc(settingsDocumentId);
  const snapshot = await settingsRef.get();

  if (!snapshot.exists) {
    await settingsRef.set({
      ...getDefaultPlanSettings(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const createdSnapshot = await settingsRef.get();

    return normalizePlanSettings(createdSnapshot.data() ?? {});
  }

  return normalizePlanSettings(snapshot.data() ?? {});
}

export async function upsertPlanSettings(
  uid: string,
  settings: PlanSettingsUpdate,
): Promise<PlanSettings> {
  const settingsRef = getUserRef(uid).collection("settings").doc(settingsDocumentId);
  const snapshot = await settingsRef.get();
  const payload: UnknownRecord = {
    ...settings,
    updatedAt: serverTimestamp(),
  };

  if (!snapshot.exists) {
    Object.assign(payload, getDefaultPlanSettings(), settings, {
      createdAt: serverTimestamp(),
    });
  }

  await settingsRef.set(payload, { merge: true });

  return getPlanSettings(uid);
}

export async function createBackendEventLog(
  uid: string,
  event: BackendEventLog,
): Promise<string> {
  const logRef = getUserRef(uid).collection("backendLogs").doc();

  await logRef.set({
    ...event,
    createdAt: serverTimestamp(),
  });

  return logRef.id;
}
