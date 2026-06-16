import { calculateMonthlyCashFlow, calculateMonthOverMonth, calculateSafeToSpend } from "./cashFlow";
import { calculateDebtPayoffPlan } from "./debtPayoff";
import type { FinancialPlanPreviewInput, FinancialPlanPreviewResult, PlanSummary } from "./types";

function buildSummary(result: Omit<FinancialPlanPreviewResult, "summary">): PlanSummary {
  const nextActions: string[] = [];
  let status: PlanSummary["status"] = "on_track";
  let primaryMessage = "Plan preview is on track with the current inputs.";

  if (result.safeToSpendResult.safeToSpendThisMonth < 0) {
    status = "off_track";
    primaryMessage = "Safe-to-spend is below zero for this month.";
    nextActions.push("Reduce discretionary spending or lower planned cash commitments.");
  }

  if (result.cashFlowResult.isNegative) {
    if (status !== "off_track") {
      status = "watch";
      primaryMessage = "Monthly cash flow is negative with the current inputs.";
    }

    nextActions.push("Review essential spending, discretionary spending, and savings targets.");
  }

  if (result.debtPayoffPlan.projectedDebtFreeMonth === null) {
    status = "off_track";
    primaryMessage = "Debt payoff target is not reachable with the current payment inputs.";
    nextActions.push("Increase total debt payment capacity or extend the target timeline.");
  } else if (
    result.debtPayoffPlan.extraNeededAboveMinimums > result.safeToSpendResult.safeToSpendThisMonth
  ) {
    if (status === "on_track") {
      status = "watch";
      primaryMessage = "Debt payoff target needs more cash than the current safe-to-spend amount.";
    }

    nextActions.push("Compare the extra debt payment target against monthly spendable cash.");
  }

  if (result.monthOverMonthResult && !result.monthOverMonthResult.improved) {
    if (status === "on_track") {
      status = "watch";
      primaryMessage = "Month-over-month cash flow is not improving.";
    }

    nextActions.push("Check what changed from the previous month.");
  }

  if (nextActions.length === 0) {
    nextActions.push("Keep monitoring monthly cash flow and debt payoff progress.");
  }

  return {
    status,
    primaryMessage,
    nextActions,
  };
}

export function buildFinancialPlanPreview(
  input: FinancialPlanPreviewInput,
): FinancialPlanPreviewResult {
  const cashFlowResult = calculateMonthlyCashFlow(input.monthlyCashFlow);
  const previousCashFlowResult = input.previousMonthlyCashFlow
    ? calculateMonthlyCashFlow(input.previousMonthlyCashFlow)
    : null;
  const monthOverMonthResult = previousCashFlowResult
    ? calculateMonthOverMonth(cashFlowResult, previousCashFlowResult)
    : null;
  const safeToSpendResult = calculateSafeToSpend(input.safeToSpend);
  const debtPayoffPlan = calculateDebtPayoffPlan({
    ...input.debtPayoff,
    startMonth: input.debtPayoff.startMonth ?? input.monthlyCashFlow.month,
  });
  const resultWithoutSummary = {
    cashFlowResult,
    monthOverMonthResult,
    safeToSpendResult,
    debtPayoffPlan,
  };

  return {
    ...resultWithoutSummary,
    summary: buildSummary(resultWithoutSummary),
  };
}
