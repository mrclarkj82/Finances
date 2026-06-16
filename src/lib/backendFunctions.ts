import { getFunctions, httpsCallable } from "firebase/functions";

import { app } from "@/lib/firebase";

export type BackendStatus = {
  ok: true;
  appMode: "personal";
  allowedUserEmailConfigured: boolean;
  defaultDebtFreeMonths: number;
  plaidEnabled: false;
  openAiEnabled: false;
  aiAssistantEnabled: false;
  timestamp: string;
};

export type HealthCheckResult = {
  ok: true;
  appMode: "personal";
  timestamp: string;
};

export type MonthlyCashFlowInput = {
  month: string;
  income: number;
  essentialSpending: number;
  discretionarySpending: number;
  debtPayments: number;
  savings: number;
  transfers?: number;
};

export type SafeToSpendInput = {
  currentSpendableCash: number;
  expectedIncomeRemaining: number;
  upcomingFixedBills: number;
  upcomingDebtMinimums: number;
  requiredDebtPayoffContribution: number;
  requiredSavingsBuffer: number;
  discretionaryAlreadySpent: number;
};

export type DebtInput = {
  id: string;
  name: string;
  balance: number;
  apr: number;
  minimumPayment: number;
  type?: string;
  dueDay?: number;
  includeInPlan: boolean;
};

export type FinancialPlanPreviewInput = {
  monthlyCashFlow: MonthlyCashFlowInput;
  previousMonthlyCashFlow?: MonthlyCashFlowInput;
  safeToSpend: SafeToSpendInput;
  debtPayoff: {
    debts: DebtInput[];
    targetMonths: number;
    strategy: "avalanche" | "snowball";
    monthlyPaymentBudget?: number;
    startMonth?: string;
  };
};

export type FinancialPlanPreviewResult = {
  cashFlowResult: {
    month: string;
    totalIncome: number;
    totalOutflow: number;
    surplusOrDeficit: number;
    isNegative: boolean;
  };
  monthOverMonthResult: {
    currentMonth: string;
    previousMonth: string;
    currentSurplusOrDeficit: number;
    previousSurplusOrDeficit: number;
    change: number;
    improved: boolean;
  } | null;
  safeToSpendResult: {
    safeToSpendThisMonth: number;
    safeToSpendPerWeek: number;
    safeToSpendPerDay: number;
    isOverTarget: boolean;
    overTargetBy: number;
  };
  debtPayoffPlan: {
    targetMonths: number;
    strategy: "avalanche" | "snowball";
    totalStartingDebt: number;
    totalMinimumPayments: number;
    requiredMonthlyPayment: number;
    extraNeededAboveMinimums: number;
    estimatedInterestPaid: number;
    projectedDebtFreeMonth: string | null;
    monthlySchedule: Array<{
      monthIndex: number;
      month: string;
      totalPayment: number;
      interestPaid: number;
      remainingDebt: number;
    }>;
    payoffOrder: Array<{
      debtId: string;
      debtName: string;
      startingBalance: number;
      apr: number;
      minimumPayment: number;
      paidOffMonth: string | null;
      payoffRank: number;
    }>;
    warnings?: string[];
  };
  summary: {
    status: "on_track" | "watch" | "off_track";
    primaryMessage: string;
    nextActions: string[];
  };
};

const functions = getFunctions(app, "us-central1");

export async function fetchBackendStatus(): Promise<BackendStatus> {
  const callable = httpsCallable<undefined, BackendStatus>(functions, "getBackendStatus");
  const result = await callable();

  return result.data;
}

export async function runBackendHealthCheck(): Promise<HealthCheckResult> {
  const callable = httpsCallable<undefined, HealthCheckResult>(functions, "healthCheck");
  const result = await callable();

  return result.data;
}

export async function previewFinancialPlan(
  input: FinancialPlanPreviewInput,
): Promise<FinancialPlanPreviewResult> {
  const callable = httpsCallable<FinancialPlanPreviewInput, FinancialPlanPreviewResult>(
    functions,
    "previewFinancialPlan",
  );
  const result = await callable(input);

  return result.data;
}
