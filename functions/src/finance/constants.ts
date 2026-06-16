import type { DebtPayoffStrategy } from "./types";

export const DEFAULT_DEBT_FREE_MONTHS = 24;
export const DEFAULT_DEBT_PAYOFF_STRATEGY: DebtPayoffStrategy = "avalanche";
export const CURRENCY_DECIMALS = 2;
export const DAYS_PER_MONTH_FOR_SAFE_TO_SPEND = 30;
export const WEEKS_PER_MONTH_FOR_SAFE_TO_SPEND = 4;
export const MAX_PAYOFF_MONTHS = 600;
export const BINARY_SEARCH_ITERATIONS = 40;
