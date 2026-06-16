export type AppMode = "personal";

export type PlanSettings = {
  appMode: AppMode;
  defaultDebtFreeMonths: number;
  monthlyBufferTarget: number;
  emergencyFundTarget: number;
  includeSavingsTransfersInCashFlow: boolean;
  includeCreditCardPaymentsAsDebtPayments: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type PlanSettingsUpdate = Partial<
  Pick<
    PlanSettings,
    | "defaultDebtFreeMonths"
    | "monthlyBufferTarget"
    | "emergencyFundTarget"
    | "includeSavingsTransfersInCashFlow"
    | "includeCreditCardPaymentsAsDebtPayments"
  >
>;

export type BackendEventLog = {
  type: string;
  status?: "ok" | "error";
  details?: Record<string, unknown>;
};

export type HealthCheckResult = {
  ok: true;
  appMode: AppMode;
  timestamp: string;
};

export type BackendStatusResult = {
  ok: true;
  appMode: AppMode;
  allowedUserEmailConfigured: boolean;
  defaultDebtFreeMonths: number;
  plaidEnabled: false;
  openAiEnabled: false;
  aiAssistantEnabled: false;
  timestamp: string;
};
