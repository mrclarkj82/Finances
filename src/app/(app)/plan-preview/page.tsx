"use client";

import { useState } from "react";

import { PageHeader } from "@/components/PageHeader";
import {
  previewFinancialPlan,
  type FinancialPlanPreviewInput,
  type FinancialPlanPreviewResult,
} from "@/lib/backendFunctions";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  currency: "USD",
  style: "currency",
});

const samplePlanInput: FinancialPlanPreviewInput = {
  monthlyCashFlow: {
    month: "2026-06",
    income: 8200,
    essentialSpending: 3900,
    discretionarySpending: 950,
    debtPayments: 875,
    savings: 450,
  },
  previousMonthlyCashFlow: {
    month: "2026-05",
    income: 8200,
    essentialSpending: 4050,
    discretionarySpending: 1125,
    debtPayments: 800,
    savings: 350,
  },
  safeToSpend: {
    currentSpendableCash: 3100,
    expectedIncomeRemaining: 4100,
    upcomingFixedBills: 2450,
    upcomingDebtMinimums: 875,
    requiredDebtPayoffContribution: 1225,
    requiredSavingsBuffer: 400,
    discretionaryAlreadySpent: 950,
  },
  debtPayoff: {
    targetMonths: 24,
    strategy: "avalanche",
    startMonth: "2026-06",
    debts: [
      {
        id: "card-1",
        name: "Credit Card",
        balance: 9800,
        apr: 24.99,
        minimumPayment: 300,
        includeInPlan: true,
      },
      {
        id: "loan-1",
        name: "Personal Loan",
        balance: 14200,
        apr: 12.5,
        minimumPayment: 575,
        includeInPlan: true,
      },
    ],
  },
};

function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export default function PlanPreviewPage() {
  const [preview, setPreview] = useState<FinancialPlanPreviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRunPreview = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await previewFinancialPlan(samplePlanInput);
      setPreview(result);
    } catch {
      setPreview(null);
      setError("Plan preview failed. Confirm Firebase Functions are deployed and the signed-in user is allowed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Phase 2"
        title="Plan Preview"
        description="Deterministic backend preview for cash flow, safe-to-spend, and debt payoff."
      />

      <section className="panel plan-preview-panel">
        <div className="panel-heading">
          <h2>Sample plan run</h2>
          <span>{preview ? preview.summary.status.replace("_", " ") : "Not run"}</span>
        </div>

        {error ? <p className="warning-card">{error}</p> : null}

        <button className="primary-button" disabled={isLoading} onClick={handleRunPreview}>
          {isLoading ? "Running..." : "Run preview"}
        </button>
      </section>

      {preview ? (
        <section className="dashboard-grid">
          <article className="panel">
            <div className="panel-heading">
              <h2>Cash flow</h2>
              <span>{preview.cashFlowResult.month}</span>
            </div>
            <dl className="compact-stat-list">
              <div>
                <dt>Total income</dt>
                <dd>{formatCurrency(preview.cashFlowResult.totalIncome)}</dd>
              </div>
              <div>
                <dt>Total outflow</dt>
                <dd>{formatCurrency(preview.cashFlowResult.totalOutflow)}</dd>
              </div>
              <div>
                <dt>Surplus or deficit</dt>
                <dd>{formatCurrency(preview.cashFlowResult.surplusOrDeficit)}</dd>
              </div>
            </dl>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h2>Safe to spend</h2>
              <span>{preview.safeToSpendResult.isOverTarget ? "Over target" : "Available"}</span>
            </div>
            <dl className="compact-stat-list">
              <div>
                <dt>This month</dt>
                <dd>{formatCurrency(preview.safeToSpendResult.safeToSpendThisMonth)}</dd>
              </div>
              <div>
                <dt>Per week</dt>
                <dd>{formatCurrency(preview.safeToSpendResult.safeToSpendPerWeek)}</dd>
              </div>
              <div>
                <dt>Per day</dt>
                <dd>{formatCurrency(preview.safeToSpendResult.safeToSpendPerDay)}</dd>
              </div>
            </dl>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h2>Debt payoff</h2>
              <span>{preview.debtPayoffPlan.strategy}</span>
            </div>
            <dl className="compact-stat-list">
              <div>
                <dt>Starting debt</dt>
                <dd>{formatCurrency(preview.debtPayoffPlan.totalStartingDebt)}</dd>
              </div>
              <div>
                <dt>Required monthly payment</dt>
                <dd>{formatCurrency(preview.debtPayoffPlan.requiredMonthlyPayment)}</dd>
              </div>
              <div>
                <dt>Projected debt-free month</dt>
                <dd>{preview.debtPayoffPlan.projectedDebtFreeMonth ?? "Not reached"}</dd>
              </div>
            </dl>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <h2>Summary</h2>
              <span>{preview.summary.status.replace("_", " ")}</span>
            </div>
            <p className="panel-copy">{preview.summary.primaryMessage}</p>
            <ul className="stack-list">
              {preview.summary.nextActions.map((action) => (
                <li key={action}>
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>
      ) : null}
    </>
  );
}
