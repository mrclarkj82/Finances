import { HttpsError, onCall } from "firebase-functions/v2/https";

import { requireAllowedUser } from "./authGuard";
import { getBackendConfig, getSafeBackendStatusConfig } from "./config";
import { invalidArgument, internalError } from "./errors";
import {
  createBackendEventLog,
  getPlanSettings as getPlanSettingsFromFirestore,
  upsertPlanSettings,
  upsertUserProfileForAllowedUser,
} from "./firestoreService";
import { buildFinancialPlanPreview } from "./finance/planEngine";
import type {
  DebtInput,
  DebtPayoffPlanInput,
  DebtPayoffStrategy,
  FinancialPlanPreviewInput,
  MonthlyCashFlowInput,
  SafeToSpendInput,
} from "./finance/types";
import type { BackendStatusResult, HealthCheckResult, PlanSettingsUpdate } from "./types";

type UnknownRecord = Record<string, unknown>;

const callableOptions = {
  region: "us-central1",
};

function nowIso(): string {
  return new Date().toISOString();
}

function ensureRecord(value: unknown, fieldName: string): UnknownRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw invalidArgument(`${fieldName} must be an object.`);
  }

  return value as UnknownRecord;
}

function getRequiredNumber(record: UnknownRecord, key: string): number {
  const value = record[key];

  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw invalidArgument(`${key} must be a finite number.`);
  }

  return value;
}

function getOptionalNumber(record: UnknownRecord, key: string): number | undefined {
  const value = record[key];

  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw invalidArgument(`${key} must be a finite number.`);
  }

  return value;
}

function getRequiredString(record: UnknownRecord, key: string): string {
  const value = record[key];

  if (typeof value !== "string" || !value.trim()) {
    throw invalidArgument(`${key} must be a non-empty string.`);
  }

  return value;
}

function getOptionalString(record: UnknownRecord, key: string): string | undefined {
  const value = record[key];

  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string" || !value.trim()) {
    throw invalidArgument(`${key} must be a non-empty string.`);
  }

  return value;
}

function getRequiredBoolean(record: UnknownRecord, key: string): boolean {
  const value = record[key];

  if (typeof value !== "boolean") {
    throw invalidArgument(`${key} must be a boolean.`);
  }

  return value;
}

function parseMonthlyCashFlow(value: unknown, fieldName: string): MonthlyCashFlowInput {
  const record = ensureRecord(value, fieldName);

  return {
    month: getRequiredString(record, "month"),
    income: getRequiredNumber(record, "income"),
    essentialSpending: getRequiredNumber(record, "essentialSpending"),
    discretionarySpending: getRequiredNumber(record, "discretionarySpending"),
    debtPayments: getRequiredNumber(record, "debtPayments"),
    savings: getRequiredNumber(record, "savings"),
    transfers: getOptionalNumber(record, "transfers"),
  };
}

function parseSafeToSpend(value: unknown): SafeToSpendInput {
  const record = ensureRecord(value, "safeToSpend");

  return {
    currentSpendableCash: getRequiredNumber(record, "currentSpendableCash"),
    expectedIncomeRemaining: getRequiredNumber(record, "expectedIncomeRemaining"),
    upcomingFixedBills: getRequiredNumber(record, "upcomingFixedBills"),
    upcomingDebtMinimums: getRequiredNumber(record, "upcomingDebtMinimums"),
    requiredDebtPayoffContribution: getRequiredNumber(record, "requiredDebtPayoffContribution"),
    requiredSavingsBuffer: getRequiredNumber(record, "requiredSavingsBuffer"),
    discretionaryAlreadySpent: getRequiredNumber(record, "discretionaryAlreadySpent"),
  };
}

function parseDebt(value: unknown, index: number): DebtInput {
  const record = ensureRecord(value, `debt ${index + 1}`);

  return {
    id: getRequiredString(record, "id"),
    name: getRequiredString(record, "name"),
    balance: getRequiredNumber(record, "balance"),
    apr: getRequiredNumber(record, "apr"),
    minimumPayment: getRequiredNumber(record, "minimumPayment"),
    type: getOptionalString(record, "type"),
    dueDay: getOptionalNumber(record, "dueDay"),
    includeInPlan: getRequiredBoolean(record, "includeInPlan"),
  };
}

function parseDebtPayoffStrategy(value: unknown): DebtPayoffStrategy {
  if (value !== "avalanche" && value !== "snowball") {
    throw invalidArgument("strategy must be avalanche or snowball.");
  }

  return value;
}

function parseDebtPayoff(value: unknown): DebtPayoffPlanInput {
  const record = ensureRecord(value, "debtPayoff");
  const debts = record.debts;

  if (!Array.isArray(debts)) {
    throw invalidArgument("debts must be an array.");
  }

  return {
    debts: debts.map((debt, index) => parseDebt(debt, index)),
    targetMonths: getRequiredNumber(record, "targetMonths"),
    strategy: parseDebtPayoffStrategy(record.strategy),
    monthlyPaymentBudget: getOptionalNumber(record, "monthlyPaymentBudget"),
    startMonth: getOptionalString(record, "startMonth"),
  };
}

function parseFinancialPlanPreviewInput(value: unknown): FinancialPlanPreviewInput {
  const record = ensureRecord(value, "previewFinancialPlan data");

  return {
    monthlyCashFlow: parseMonthlyCashFlow(record.monthlyCashFlow, "monthlyCashFlow"),
    previousMonthlyCashFlow:
      record.previousMonthlyCashFlow === undefined
        ? undefined
        : parseMonthlyCashFlow(record.previousMonthlyCashFlow, "previousMonthlyCashFlow"),
    safeToSpend: parseSafeToSpend(record.safeToSpend),
    debtPayoff: parseDebtPayoff(record.debtPayoff),
  };
}

function parsePlanSettingsUpdate(value: unknown): PlanSettingsUpdate {
  const record = ensureRecord(value, "plan settings");
  const update: PlanSettingsUpdate = {};

  if (record.defaultDebtFreeMonths !== undefined) {
    const valueToValidate = getRequiredNumber(record, "defaultDebtFreeMonths");

    if (!Number.isInteger(valueToValidate) || valueToValidate < 1 || valueToValidate > 120) {
      throw invalidArgument("defaultDebtFreeMonths must be an integer from 1 to 120.");
    }

    update.defaultDebtFreeMonths = valueToValidate;
  }

  if (record.monthlyBufferTarget !== undefined) {
    const valueToValidate = getRequiredNumber(record, "monthlyBufferTarget");

    if (valueToValidate < 0) {
      throw invalidArgument("monthlyBufferTarget must be greater than or equal to 0.");
    }

    update.monthlyBufferTarget = valueToValidate;
  }

  if (record.emergencyFundTarget !== undefined) {
    const valueToValidate = getRequiredNumber(record, "emergencyFundTarget");

    if (valueToValidate < 0) {
      throw invalidArgument("emergencyFundTarget must be greater than or equal to 0.");
    }

    update.emergencyFundTarget = valueToValidate;
  }

  if (record.includeSavingsTransfersInCashFlow !== undefined) {
    update.includeSavingsTransfersInCashFlow = getRequiredBoolean(
      record,
      "includeSavingsTransfersInCashFlow",
    );
  }

  if (record.includeCreditCardPaymentsAsDebtPayments !== undefined) {
    update.includeCreditCardPaymentsAsDebtPayments = getRequiredBoolean(
      record,
      "includeCreditCardPaymentsAsDebtPayments",
    );
  }

  return update;
}

function normalizeCallableError(error: unknown): never {
  if (error instanceof HttpsError) {
    throw error;
  }

  if (error instanceof RangeError) {
    throw invalidArgument(error.message);
  }

  throw internalError();
}

export const healthCheck = onCall<unknown>(callableOptions, async (request) => {
  const user = requireAllowedUser(request);
  const config = getBackendConfig();
  await upsertUserProfileForAllowedUser(user);

  return {
    ok: true,
    appMode: config.appMode,
    timestamp: nowIso(),
  } satisfies HealthCheckResult;
});

export const getBackendStatus = onCall<unknown>(callableOptions, async (request) => {
  const user = requireAllowedUser(request);
  const config = getSafeBackendStatusConfig();
  await upsertUserProfileForAllowedUser(user);

  return {
    ok: true,
    appMode: config.appMode,
    allowedUserEmailConfigured: config.allowedUserEmailConfigured,
    defaultDebtFreeMonths: config.defaultDebtFreeMonths,
    plaidEnabled: false,
    openAiEnabled: false,
    aiAssistantEnabled: false,
    timestamp: nowIso(),
  } satisfies BackendStatusResult;
});

export const getPlanSettings = onCall<unknown>(callableOptions, async (request) => {
  const user = requireAllowedUser(request);
  await upsertUserProfileForAllowedUser(user);

  return getPlanSettingsFromFirestore(user.uid);
});

export const updatePlanSettings = onCall<unknown>(callableOptions, async (request) => {
  try {
    const user = requireAllowedUser(request);
    const update = parsePlanSettingsUpdate(request.data);
    await upsertUserProfileForAllowedUser(user);
    const settings = await upsertPlanSettings(user.uid, update);
    await createBackendEventLog(user.uid, { type: "plan_settings_updated", status: "ok" });

    return settings;
  } catch (error) {
    return normalizeCallableError(error);
  }
});

export const previewFinancialPlan = onCall<unknown>(callableOptions, async (request) => {
  try {
    const user = requireAllowedUser(request);
    const input = parseFinancialPlanPreviewInput(request.data);
    await upsertUserProfileForAllowedUser(user);
    const preview = buildFinancialPlanPreview(input);
    await createBackendEventLog(user.uid, { type: "financial_plan_previewed", status: "ok" });

    return preview;
  } catch (error) {
    return normalizeCallableError(error);
  }
});
