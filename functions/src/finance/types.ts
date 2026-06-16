export type TransactionType =
  | "income"
  | "essential"
  | "discretionary"
  | "debt_payment"
  | "transfer"
  | "savings"
  | "ignore"
  | "other";

export type NormalizedTransaction = {
  id: string;
  date: string;
  merchantName: string;
  category: string;
  amount: number;
  type: TransactionType;
  accountId?: string;
  pending?: boolean;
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

export type MonthlyCashFlowResult = {
  month: string;
  totalIncome: number;
  totalOutflow: number;
  surplusOrDeficit: number;
  isNegative: boolean;
};

export type MonthOverMonthResult = {
  currentMonth: string;
  previousMonth: string;
  currentSurplusOrDeficit: number;
  previousSurplusOrDeficit: number;
  change: number;
  improved: boolean;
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

export type DebtPayoffStrategy = "avalanche" | "snowball";

export type DebtPayoffPlanInput = {
  debts: DebtInput[];
  targetMonths: number;
  strategy: DebtPayoffStrategy;
  monthlyPaymentBudget?: number;
  startMonth?: string;
};

export type DebtPaymentDetail = {
  debtId: string;
  debtName: string;
  startingBalance: number;
  interestCharged: number;
  payment: number;
  endingBalance: number;
  paidOff: boolean;
};

export type DebtPayoffMonth = {
  monthIndex: number;
  month: string;
  totalPayment: number;
  interestPaid: number;
  remainingDebt: number;
  debts: DebtPaymentDetail[];
};

export type DebtPayoffOrderItem = {
  debtId: string;
  debtName: string;
  startingBalance: number;
  apr: number;
  minimumPayment: number;
  paidOffMonth: string | null;
  payoffRank: number;
};

export type DebtPayoffPlanResult = {
  targetMonths: number;
  strategy: DebtPayoffStrategy;
  totalStartingDebt: number;
  totalMinimumPayments: number;
  requiredMonthlyPayment: number;
  extraNeededAboveMinimums: number;
  estimatedInterestPaid: number;
  projectedDebtFreeMonth: string | null;
  monthlySchedule: DebtPayoffMonth[];
  payoffOrder: DebtPayoffOrderItem[];
  warnings?: string[];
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

export type SafeToSpendResult = {
  safeToSpendThisMonth: number;
  safeToSpendPerWeek: number;
  safeToSpendPerDay: number;
  isOverTarget: boolean;
  overTargetBy: number;
};

export type FinancialPlanPreviewInput = {
  monthlyCashFlow: MonthlyCashFlowInput;
  previousMonthlyCashFlow?: MonthlyCashFlowInput;
  safeToSpend: SafeToSpendInput;
  debtPayoff: DebtPayoffPlanInput;
};

export type PlanSummary = {
  status: "on_track" | "watch" | "off_track";
  primaryMessage: string;
  nextActions: string[];
};

export type FinancialPlanPreviewResult = {
  cashFlowResult: MonthlyCashFlowResult;
  monthOverMonthResult: MonthOverMonthResult | null;
  safeToSpendResult: SafeToSpendResult;
  debtPayoffPlan: DebtPayoffPlanResult;
  summary: PlanSummary;
};
