export type SummaryCard = {
  label: string;
  value: string;
  detail: string;
  tone: "neutral" | "positive" | "warning";
};

export type Account = {
  name: string;
  type: string;
  balance: string;
  note: string;
};

export type Transaction = {
  date: string;
  merchant: string;
  category: string;
  account: string;
  amount: string;
};

export type RecurringBill = {
  merchant: string;
  frequency: string;
  nextDate: string;
  averageAmount: string;
};

export const summaryCards: SummaryCard[] = [
  {
    label: "Total cash",
    value: "$12,480",
    detail: "Checking and savings placeholder",
    tone: "positive",
  },
  {
    label: "Total debt",
    value: "$8,940",
    detail: "Credit cards and loans placeholder",
    tone: "warning",
  },
  {
    label: "Net worth",
    value: "$42,120",
    detail: "Mock assets minus liabilities",
    tone: "neutral",
  },
  {
    label: "Monthly spending",
    value: "$3,260",
    detail: "June mock spend",
    tone: "neutral",
  },
];

export const accounts: Account[] = [
  {
    name: "Everyday Checking",
    type: "Checking",
    balance: "$4,280",
    note: "Primary cash account",
  },
  {
    name: "Emergency Savings",
    type: "Savings",
    balance: "$8,200",
    note: "Short-term reserves",
  },
  {
    name: "Rewards Card",
    type: "Credit card",
    balance: "-$1,840",
    note: "Mock statement balance",
  },
  {
    name: "Brokerage",
    type: "Investment account",
    balance: "$38,500",
    note: "Long-term holdings placeholder",
  },
  {
    name: "Home Loan",
    type: "Mortgage or loan",
    balance: "-$7,100",
    note: "Sample liability",
  },
];

export const transactions: Transaction[] = [
  {
    date: "2026-06-14",
    merchant: "Neighborhood Market",
    category: "Groceries",
    account: "Everyday Checking",
    amount: "-$84.32",
  },
  {
    date: "2026-06-13",
    merchant: "City Power",
    category: "Bills & utilities",
    account: "Everyday Checking",
    amount: "-$126.44",
  },
  {
    date: "2026-06-12",
    merchant: "Payroll Deposit",
    category: "Income",
    account: "Everyday Checking",
    amount: "$3,250.00",
  },
  {
    date: "2026-06-10",
    merchant: "Fuel Stop",
    category: "Transportation",
    account: "Rewards Card",
    amount: "-$46.18",
  },
  {
    date: "2026-06-09",
    merchant: "Streaming Service",
    category: "Entertainment",
    account: "Rewards Card",
    amount: "-$17.99",
  },
];

export const recurringBills: RecurringBill[] = [
  {
    merchant: "Mortgage",
    frequency: "Monthly",
    nextDate: "2026-07-01",
    averageAmount: "$1,650.00",
  },
  {
    merchant: "City Power",
    frequency: "Monthly",
    nextDate: "2026-07-12",
    averageAmount: "$124.00",
  },
  {
    merchant: "Internet Provider",
    frequency: "Monthly",
    nextDate: "2026-07-15",
    averageAmount: "$72.50",
  },
  {
    merchant: "Streaming Service",
    frequency: "Monthly",
    nextDate: "2026-07-09",
    averageAmount: "$17.99",
  },
];
