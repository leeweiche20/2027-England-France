export type ExpenseCurrency = 'GBP' | 'EUR' | 'TWD';
export type ExpenseCategory = 'food' | 'transit' | 'ticket' | 'shopping' | 'lodging' | 'other';
export type PaymentMethod = 'card' | 'cash' | 'applepay';

export interface TripExpenseItem {
  id: string;
  day: number;
  title: string;
  category: ExpenseCategory;
  currency: ExpenseCurrency;
  amount: number;
  rateToTwd: number;
  amountTwd: number;
  paymentMethod: PaymentMethod;
  note: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ExpenseDraft {
  day: number;
  title: string;
  category: ExpenseCategory;
  currency: ExpenseCurrency;
  amount: number;
  paymentMethod: PaymentMethod;
  note: string;
}

export const EXPENSE_CATEGORIES: {
  key: ExpenseCategory;
  label: string;
  dotClass: string;
  barClass: string;
}[] = [
  { key: 'food', label: '餐飲咖啡', dotClass: 'bg-brass', barClass: 'bg-brass' },
  { key: 'transit', label: '交通地鐵', dotClass: 'bg-london', barClass: 'bg-london' },
  { key: 'ticket', label: '門票演出', dotClass: 'bg-paris', barClass: 'bg-paris' },
  { key: 'shopping', label: '購物伴手', dotClass: 'bg-forest', barClass: 'bg-forest' },
  { key: 'lodging', label: '住宿稅費', dotClass: 'bg-[#4b5563]', barClass: 'bg-[#4b5563]' },
  { key: 'other', label: '其他雜支', dotClass: 'bg-[#8b8579]', barClass: 'bg-[#8b8579]' },
];

export const PAYMENT_METHODS: { key: PaymentMethod; label: string }[] = [
  { key: 'card', label: '信用卡' },
  { key: 'applepay', label: '行動支付' },
  { key: 'cash', label: '現金' },
];

export const CURRENCY_META: Record<ExpenseCurrency, { symbol: string; label: string }> = {
  GBP: { symbol: '£', label: 'GBP' },
  EUR: { symbol: '€', label: 'EUR' },
  TWD: { symbol: 'NT$', label: 'TWD' },
};

// Schema limits synced verbatim with firebase-blueprint.json
export const SCHEMA_LIMITS = {
  customCheckMaxLength: 160,
  memoProviderMaxLength: 120,
  memoCodeMaxLength: 120,
  memoNotesMaxLength: 1000,
  expenseTitleMaxLength: 120,
  expenseNoteMaxLength: 300,
  checkedIdsMaxItems: 150,
  visitedStopKeysMaxItems: 250,
  favoritePocketIdsMaxItems: 200,
  maxAmount: 10000000,
  maxBudgetTwd: 10000000,
  maxRateToTwd: 500,
};

export function formatCurrencyAmount(amount: number, currency: ExpenseCurrency): string {
  const { symbol } = CURRENCY_META[currency];
  if (currency === 'TWD') {
    return `${symbol} ${Math.round(amount).toLocaleString('en-US')}`;
  }
  const hasDecimals = Math.abs(amount - Math.round(amount)) > 0.001;
  return `${symbol} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function sanitizeExpenseId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  return cleaned || `exp-${Date.now()}`;
}

export function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}
