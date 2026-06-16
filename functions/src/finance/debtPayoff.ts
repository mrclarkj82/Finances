import {
  BINARY_SEARCH_ITERATIONS,
  DEFAULT_DEBT_FREE_MONTHS,
  DEFAULT_DEBT_PAYOFF_STRATEGY,
  MAX_PAYOFF_MONTHS,
} from "./constants";
import { roundCurrency } from "./cashFlow";
import type {
  DebtInput,
  DebtPaymentDetail,
  DebtPayoffMonth,
  DebtPayoffOrderItem,
  DebtPayoffPlanInput,
  DebtPayoffPlanResult,
  DebtPayoffStrategy,
} from "./types";

type DebtState = DebtInput & {
  balance: number;
  startingBalance: number;
  paidOffMonth: string | null;
};

type SimulationResult = {
  schedule: DebtPayoffMonth[];
  payoffOrder: DebtPayoffOrderItem[];
  estimatedInterestPaid: number;
  projectedDebtFreeMonth: string | null;
  paidOffWithinMaxMonths: boolean;
  warnings: string[];
};

const monthPattern = /^\d{4}-\d{2}$/;

function assertNonNegative(value: number, fieldName: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${fieldName} must be a finite number greater than or equal to 0.`);
  }
}

function assertPositiveInteger(value: number, fieldName: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${fieldName} must be a positive integer.`);
  }
}

function normalizeTargetMonths(targetMonths: number): number {
  if (!Number.isFinite(targetMonths)) {
    return DEFAULT_DEBT_FREE_MONTHS;
  }

  const roundedMonths = Math.floor(targetMonths);

  return Math.max(1, Math.min(MAX_PAYOFF_MONTHS, roundedMonths));
}

function getCurrentMonth(): string {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");

  return `${now.getFullYear()}-${month}`;
}

function normalizeStartMonth(startMonth: string | undefined): string {
  if (!startMonth) {
    return getCurrentMonth();
  }

  if (!monthPattern.test(startMonth)) {
    throw new RangeError("startMonth must use YYYY-MM format.");
  }

  return startMonth;
}

function addMonths(month: string, monthsToAdd: number): string {
  const [yearPart, monthPart] = month.split("-").map(Number);
  const date = new Date(Date.UTC(yearPart, monthPart - 1 + monthsToAdd, 1));
  const nextMonth = `${date.getUTCMonth() + 1}`.padStart(2, "0");

  return `${date.getUTCFullYear()}-${nextMonth}`;
}

function validateDebt(debt: DebtInput): void {
  if (!debt.id.trim()) {
    throw new RangeError("Debt id is required.");
  }

  if (!debt.name.trim()) {
    throw new RangeError("Debt name is required.");
  }

  assertNonNegative(debt.balance, "balance");
  assertNonNegative(debt.apr, "apr");
  assertNonNegative(debt.minimumPayment, "minimumPayment");

  if (debt.dueDay !== undefined && (!Number.isInteger(debt.dueDay) || debt.dueDay < 1 || debt.dueDay > 31)) {
    throw new RangeError("dueDay must be an integer from 1 to 31.");
  }
}

function getIncludedDebts(debts: DebtInput[]): DebtState[] {
  return debts
    .filter((debt) => debt.includeInPlan && debt.balance > 0)
    .map((debt) => {
      validateDebt(debt);

      return {
        ...debt,
        balance: roundCurrency(debt.balance),
        minimumPayment: roundCurrency(debt.minimumPayment),
        startingBalance: roundCurrency(debt.balance),
        paidOffMonth: null,
      };
    });
}

function sortDebtStates(debts: DebtState[], strategy: DebtPayoffStrategy): DebtState[] {
  return [...debts].sort((a, b) => {
    if (strategy === "snowball") {
      return a.balance - b.balance || b.apr - a.apr || a.name.localeCompare(b.name);
    }

    return b.apr - a.apr || b.balance - a.balance || a.name.localeCompare(b.name);
  });
}

function getTotalBalance(debts: DebtState[]): number {
  return roundCurrency(debts.reduce((total, debt) => total + debt.balance, 0));
}

function getTotalMinimumPayments(debts: DebtState[]): number {
  return roundCurrency(debts.reduce((total, debt) => total + debt.minimumPayment, 0));
}

function getMonthlyRate(apr: number): number {
  return apr / 100 / 12;
}

export function calculateRequiredPaymentForSingleDebt(
  balance: number,
  apr: number,
  months: number,
): number {
  assertNonNegative(balance, "balance");
  assertNonNegative(apr, "apr");
  assertPositiveInteger(months, "months");

  if (balance === 0) {
    return 0;
  }

  const monthlyRate = getMonthlyRate(apr);

  if (monthlyRate === 0) {
    return roundCurrency(balance / months);
  }

  const payment = (balance * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));

  return roundCurrency(payment);
}

function createPayoffOrder(debts: DebtState[], strategy: DebtPayoffStrategy): DebtPayoffOrderItem[] {
  return sortDebtStates(debts, strategy).map((debt, index) => ({
    debtId: debt.id,
    debtName: debt.name,
    startingBalance: debt.startingBalance,
    apr: debt.apr,
    minimumPayment: debt.minimumPayment,
    paidOffMonth: debt.paidOffMonth,
    payoffRank: index + 1,
  }));
}

function applyPaymentToDebt(
  debt: DebtState,
  amount: number,
  detailsByDebtId: Map<string, DebtPaymentDetail>,
): number {
  if (debt.balance <= 0 || amount <= 0) {
    return 0;
  }

  const payment = roundCurrency(Math.min(debt.balance, amount));
  debt.balance = roundCurrency(debt.balance - payment);

  const detail = detailsByDebtId.get(debt.id);

  if (detail) {
    detail.payment = roundCurrency(detail.payment + payment);
    detail.endingBalance = debt.balance;
    detail.paidOff = debt.balance === 0;
  }

  return payment;
}

function runSimulation(
  debts: DebtState[],
  strategy: DebtPayoffStrategy,
  monthlyPaymentBudget: number,
  startMonth: string,
  maxMonths: number,
): SimulationResult {
  const workingDebts = debts.map((debt) => ({ ...debt }));
  const schedule: DebtPayoffMonth[] = [];
  const warnings: string[] = [];
  let estimatedInterestPaid = 0;
  let projectedDebtFreeMonth: string | null = null;
  let previousRemainingDebt = getTotalBalance(workingDebts);

  for (let monthIndex = 1; monthIndex <= maxMonths; monthIndex += 1) {
    const month = addMonths(startMonth, monthIndex - 1);
    const activeDebts = workingDebts.filter((debt) => debt.balance > 0);

    if (activeDebts.length === 0) {
      projectedDebtFreeMonth = addMonths(startMonth, monthIndex - 2);
      break;
    }

    const detailsByDebtId = new Map<string, DebtPaymentDetail>();
    let interestPaidThisMonth = 0;

    for (const debt of activeDebts) {
      const startingBalance = debt.balance;
      const interestCharged = roundCurrency(debt.balance * getMonthlyRate(debt.apr));
      debt.balance = roundCurrency(debt.balance + interestCharged);
      interestPaidThisMonth = roundCurrency(interestPaidThisMonth + interestCharged);

      detailsByDebtId.set(debt.id, {
        debtId: debt.id,
        debtName: debt.name,
        startingBalance,
        interestCharged,
        payment: 0,
        endingBalance: debt.balance,
        paidOff: false,
      });
    }

    let remainingBudget = roundCurrency(monthlyPaymentBudget);
    let totalPaymentThisMonth = 0;

    for (const debt of activeDebts) {
      const minimumPayment = Math.min(debt.minimumPayment, remainingBudget);
      const payment = applyPaymentToDebt(debt, minimumPayment, detailsByDebtId);
      totalPaymentThisMonth = roundCurrency(totalPaymentThisMonth + payment);
      remainingBudget = roundCurrency(remainingBudget - payment);
    }

    while (remainingBudget > 0.009) {
      const prioritizedDebt = sortDebtStates(
        workingDebts.filter((debt) => debt.balance > 0),
        strategy,
      )[0];

      if (!prioritizedDebt) {
        break;
      }

      const payment = applyPaymentToDebt(prioritizedDebt, remainingBudget, detailsByDebtId);

      if (payment <= 0) {
        break;
      }

      totalPaymentThisMonth = roundCurrency(totalPaymentThisMonth + payment);
      remainingBudget = roundCurrency(remainingBudget - payment);
    }

    for (const debt of workingDebts) {
      if (debt.balance === 0 && debt.paidOffMonth === null) {
        debt.paidOffMonth = month;
      }
    }

    const remainingDebt = getTotalBalance(workingDebts);
    estimatedInterestPaid = roundCurrency(estimatedInterestPaid + interestPaidThisMonth);

    schedule.push({
      monthIndex,
      month,
      totalPayment: totalPaymentThisMonth,
      interestPaid: interestPaidThisMonth,
      remainingDebt,
      debts: activeDebts.map((debt) => detailsByDebtId.get(debt.id)).filter(Boolean) as DebtPaymentDetail[],
    });

    if (remainingDebt === 0) {
      projectedDebtFreeMonth = month;
      break;
    }

    if (remainingDebt >= previousRemainingDebt && totalPaymentThisMonth <= interestPaidThisMonth) {
      warnings.push("Monthly payment budget is not reducing total debt.");
      break;
    }

    previousRemainingDebt = remainingDebt;
  }

  return {
    schedule,
    payoffOrder: createPayoffOrder(workingDebts, strategy),
    estimatedInterestPaid,
    projectedDebtFreeMonth,
    paidOffWithinMaxMonths: projectedDebtFreeMonth !== null,
    warnings,
  };
}

export function simulateDebtPayoff(input: DebtPayoffPlanInput): DebtPayoffPlanResult {
  const strategy = input.strategy ?? DEFAULT_DEBT_PAYOFF_STRATEGY;
  const targetMonths = normalizeTargetMonths(input.targetMonths);
  const startMonth = normalizeStartMonth(input.startMonth);
  const includedDebts = getIncludedDebts(input.debts);
  const totalStartingDebt = getTotalBalance(includedDebts);
  const totalMinimumPayments = getTotalMinimumPayments(includedDebts);

  if (includedDebts.length === 0) {
    return {
      targetMonths,
      strategy,
      totalStartingDebt: 0,
      totalMinimumPayments: 0,
      requiredMonthlyPayment: 0,
      extraNeededAboveMinimums: 0,
      estimatedInterestPaid: 0,
      projectedDebtFreeMonth: null,
      monthlySchedule: [],
      payoffOrder: [],
      warnings: [],
    };
  }

  const requestedBudget = input.monthlyPaymentBudget ?? totalMinimumPayments;
  assertNonNegative(requestedBudget, "monthlyPaymentBudget");
  const monthlyPaymentBudget = roundCurrency(Math.max(requestedBudget, totalMinimumPayments));
  const simulation = runSimulation(
    includedDebts,
    strategy,
    monthlyPaymentBudget,
    startMonth,
    MAX_PAYOFF_MONTHS,
  );

  return {
    targetMonths,
    strategy,
    totalStartingDebt,
    totalMinimumPayments,
    requiredMonthlyPayment: monthlyPaymentBudget,
    extraNeededAboveMinimums: roundCurrency(Math.max(0, monthlyPaymentBudget - totalMinimumPayments)),
    estimatedInterestPaid: simulation.estimatedInterestPaid,
    projectedDebtFreeMonth: simulation.projectedDebtFreeMonth,
    monthlySchedule: simulation.schedule,
    payoffOrder: simulation.payoffOrder,
    warnings: simulation.warnings,
  };
}

function paysWithinTarget(
  debts: DebtState[],
  strategy: DebtPayoffStrategy,
  monthlyPaymentBudget: number,
  startMonth: string,
  targetMonths: number,
): boolean {
  return runSimulation(debts, strategy, monthlyPaymentBudget, startMonth, targetMonths)
    .paidOffWithinMaxMonths;
}

export function calculateDebtPayoffPlan(input: DebtPayoffPlanInput): DebtPayoffPlanResult {
  const strategy = input.strategy ?? DEFAULT_DEBT_PAYOFF_STRATEGY;
  const targetMonths = normalizeTargetMonths(input.targetMonths);
  const startMonth = normalizeStartMonth(input.startMonth);
  const includedDebts = getIncludedDebts(input.debts);
  const totalStartingDebt = getTotalBalance(includedDebts);
  const totalMinimumPayments = getTotalMinimumPayments(includedDebts);

  if (includedDebts.length === 0) {
    return simulateDebtPayoff({ ...input, strategy, targetMonths, monthlyPaymentBudget: 0, startMonth });
  }

  let requiredMonthlyPayment = totalMinimumPayments;

  if (!paysWithinTarget(includedDebts, strategy, requiredMonthlyPayment, startMonth, targetMonths)) {
    let lowerBound = totalMinimumPayments;
    let upperBound = Math.max(
      roundCurrency(totalMinimumPayments + totalStartingDebt / targetMonths),
      roundCurrency(totalStartingDebt / targetMonths + 100),
    );
    let expansionCount = 0;

    while (
      !paysWithinTarget(includedDebts, strategy, upperBound, startMonth, targetMonths) &&
      expansionCount < 20
    ) {
      upperBound = roundCurrency(upperBound * 1.5 + 100);
      expansionCount += 1;
    }

    if (expansionCount >= 20) {
      requiredMonthlyPayment = upperBound;
    } else {
      for (let iteration = 0; iteration < BINARY_SEARCH_ITERATIONS; iteration += 1) {
        const midpoint = roundCurrency((lowerBound + upperBound) / 2);

        if (paysWithinTarget(includedDebts, strategy, midpoint, startMonth, targetMonths)) {
          upperBound = midpoint;
        } else {
          lowerBound = midpoint;
        }
      }

      requiredMonthlyPayment = upperBound;
    }
  }

  return simulateDebtPayoff({
    ...input,
    strategy,
    targetMonths,
    monthlyPaymentBudget: requiredMonthlyPayment,
    startMonth,
  });
}
