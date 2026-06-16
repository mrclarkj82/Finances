import {
  DAYS_PER_MONTH_FOR_SAFE_TO_SPEND,
  WEEKS_PER_MONTH_FOR_SAFE_TO_SPEND,
} from "./constants";
import type {
  MonthlyCashFlowInput,
  MonthlyCashFlowResult,
  MonthOverMonthResult,
  SafeToSpendInput,
  SafeToSpendResult,
} from "./types";

const monthPattern = /^\d{4}-\d{2}$/;

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError("Currency value must be finite.");
  }

  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function assertFiniteNumber(value: number, fieldName: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${fieldName} must be a finite number.`);
  }
}

function assertNonNegativeNumber(value: number, fieldName: string): void {
  assertFiniteNumber(value, fieldName);

  if (value < 0) {
    throw new RangeError(`${fieldName} must be greater than or equal to 0.`);
  }
}

function assertMonth(value: string, fieldName: string): void {
  if (!monthPattern.test(value)) {
    throw new RangeError(`${fieldName} must use YYYY-MM format.`);
  }
}

export function calculateMonthlyCashFlow(input: MonthlyCashFlowInput): MonthlyCashFlowResult {
  assertMonth(input.month, "month");
  assertNonNegativeNumber(input.income, "income");
  assertNonNegativeNumber(input.essentialSpending, "essentialSpending");
  assertNonNegativeNumber(input.discretionarySpending, "discretionarySpending");
  assertNonNegativeNumber(input.debtPayments, "debtPayments");
  assertNonNegativeNumber(input.savings, "savings");

  if (input.transfers !== undefined) {
    assertNonNegativeNumber(input.transfers, "transfers");
  }

  const totalIncome = roundCurrency(input.income);
  const totalOutflow = roundCurrency(
    input.essentialSpending + input.discretionarySpending + input.debtPayments + input.savings,
  );
  const surplusOrDeficit = roundCurrency(totalIncome - totalOutflow);

  return {
    month: input.month,
    totalIncome,
    totalOutflow,
    surplusOrDeficit,
    isNegative: surplusOrDeficit < 0,
  };
}

export function calculateMonthOverMonth(
  current: MonthlyCashFlowResult,
  previous: MonthlyCashFlowResult,
): MonthOverMonthResult {
  assertMonth(current.month, "current.month");
  assertMonth(previous.month, "previous.month");
  assertFiniteNumber(current.surplusOrDeficit, "current.surplusOrDeficit");
  assertFiniteNumber(previous.surplusOrDeficit, "previous.surplusOrDeficit");

  const change = roundCurrency(current.surplusOrDeficit - previous.surplusOrDeficit);

  return {
    currentMonth: current.month,
    previousMonth: previous.month,
    currentSurplusOrDeficit: roundCurrency(current.surplusOrDeficit),
    previousSurplusOrDeficit: roundCurrency(previous.surplusOrDeficit),
    change,
    improved: change > 0,
  };
}

export function calculateSafeToSpend(input: SafeToSpendInput): SafeToSpendResult {
  assertFiniteNumber(input.currentSpendableCash, "currentSpendableCash");
  assertNonNegativeNumber(input.expectedIncomeRemaining, "expectedIncomeRemaining");
  assertNonNegativeNumber(input.upcomingFixedBills, "upcomingFixedBills");
  assertNonNegativeNumber(input.upcomingDebtMinimums, "upcomingDebtMinimums");
  assertNonNegativeNumber(input.requiredDebtPayoffContribution, "requiredDebtPayoffContribution");
  assertNonNegativeNumber(input.requiredSavingsBuffer, "requiredSavingsBuffer");
  assertNonNegativeNumber(input.discretionaryAlreadySpent, "discretionaryAlreadySpent");

  const safeToSpendThisMonth = roundCurrency(
    input.currentSpendableCash +
      input.expectedIncomeRemaining -
      input.upcomingFixedBills -
      input.upcomingDebtMinimums -
      input.requiredDebtPayoffContribution -
      input.requiredSavingsBuffer -
      input.discretionaryAlreadySpent,
  );
  const positiveSafeSpend = Math.max(0, safeToSpendThisMonth);

  return {
    safeToSpendThisMonth,
    safeToSpendPerWeek: roundCurrency(positiveSafeSpend / WEEKS_PER_MONTH_FOR_SAFE_TO_SPEND),
    safeToSpendPerDay: roundCurrency(positiveSafeSpend / DAYS_PER_MONTH_FOR_SAFE_TO_SPEND),
    isOverTarget: safeToSpendThisMonth < 0,
    overTargetBy: roundCurrency(Math.max(0, -safeToSpendThisMonth)),
  };
}
