export type ExpenseCurrency = 'GBP' | 'EUR' | 'TWD';
export type ExpenseCategory =
  | 'food'
  | 'transit'
  | 'ticket'
  | 'shopping'
  | 'lodging'
  | 'other'
  | 'settlement';
export type PaymentMethod = 'card' | 'cash' | 'applepay';
export type MemberId = 'me' | 'sharon' | 'hailyn' | 'arthur';

export const TRIP_OWNER_EMAIL = 'leeweiche20@gmail.com';
export const BOOTSTRAPPED_MEMBER_EMAILS: Record<string, MemberId> = {
  'leeweiche20@gmail.com': 'me',
  'moiestpour@gmail.com': 'sharon',
  'hailyn.hau@gmail.com': 'hailyn',
};

export const TRIP_MEMBERS: {
  id: MemberId;
  name: string;
  initial: string;
  badgeClass: string;
}[] = [
  { id: 'me', name: 'John', initial: 'J', badgeClass: 'bg-ink text-white' },
  { id: 'sharon', name: 'Sharon', initial: 'S', badgeClass: 'bg-paris text-white' },
  { id: 'hailyn', name: 'Hailyn', initial: 'H', badgeClass: 'bg-london text-white' },
  { id: 'arthur', name: 'Arthur', initial: 'A', badgeClass: 'bg-forest text-white' },
];

export const ALL_MEMBER_IDS: MemberId[] = ['me', 'sharon', 'hailyn', 'arthur'];

export function isMemberId(val: unknown): val is MemberId {
  return val === 'me' || val === 'sharon' || val === 'hailyn' || val === 'arthur';
}

export function getMemberName(id: MemberId): string {
  return TRIP_MEMBERS.find((m) => m.id === id)?.name ?? 'John';
}

export function getDefaultMemberForEmail(email: string | null | undefined): MemberId {
  const normalized = (email ?? '').trim().toLowerCase();
  if (!normalized) return 'me';
  return BOOTSTRAPPED_MEMBER_EMAILS[normalized] ?? 'arthur';
}

export function isTripOwnerEmailClient(email: string | null | undefined): boolean {
  return (email ?? '').trim().toLowerCase() === TRIP_OWNER_EMAIL;
}

export function isBootstrappedMemberEmailClient(email: string | null | undefined): boolean {
  const normalized = (email ?? '').trim().toLowerCase();
  return normalized in BOOTSTRAPPED_MEMBER_EMAILS;
}

export function sanitizeSplitMembers(raw: unknown): MemberId[] {
  if (!Array.isArray(raw)) return [...ALL_MEMBER_IDS];
  const seen = new Set<MemberId>();
  for (const item of raw) {
    if (isMemberId(item)) seen.add(item);
  }
  const ordered = ALL_MEMBER_IDS.filter((id) => seen.has(id));
  return ordered.length > 0 ? ordered : [...ALL_MEMBER_IDS];
}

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
  paidBy: MemberId;
  splitBetween: MemberId[];
  note: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface MemberBalanceSummary {
  id: MemberId;
  name: string;
  paidTwd: number;
  shareTwd: number;
  netTwd: number;
}

export interface SettlementTransfer {
  from: MemberId;
  to: MemberId;
  amountTwd: number;
}

/**
 * Calculates per-member paid/share/net totals in TWD and computes a minimal
 * greedy list of transfers to settle balances cleanly.
 */
export function calculateMemberSettlement(expenses: TripExpenseItem[]): {
  summaries: MemberBalanceSummary[];
  transfers: SettlementTransfer[];
} {
  const paid = new Map<MemberId, number>();
  const share = new Map<MemberId, number>();
  for (const id of ALL_MEMBER_IDS) {
    paid.set(id, 0);
    share.set(id, 0);
  }

  for (const exp of expenses) {
    const payer: MemberId = isMemberId(exp.paidBy) ? exp.paidBy : 'me';
    const members = sanitizeSplitMembers(exp.splitBetween);
    paid.set(payer, (paid.get(payer) ?? 0) + exp.amountTwd);

    const baseShare = Math.floor(exp.amountTwd / members.length);
    let remainder = Math.round(exp.amountTwd) - baseShare * members.length;
    for (const m of members) {
      const extra = remainder > 0 ? 1 : 0;
      if (remainder > 0) remainder -= 1;
      share.set(m, (share.get(m) ?? 0) + baseShare + extra);
    }
  }

  const summaries: MemberBalanceSummary[] = TRIP_MEMBERS.map((m) => {
    const p = Math.round(paid.get(m.id) ?? 0);
    const s = Math.round(share.get(m.id) ?? 0);
    return {
      id: m.id,
      name: m.name,
      paidTwd: p,
      shareTwd: s,
      netTwd: p - s,
    };
  });

  // Minimal greedy settlement transfers
  const creditors = summaries
    .filter((s) => s.netTwd > 0)
    .map((s) => ({ id: s.id, amount: s.netTwd }))
    .sort((a, b) => b.amount - a.amount);
  const debtors = summaries
    .filter((s) => s.netTwd < 0)
    .map((s) => ({ id: s.id, amount: -s.netTwd }))
    .sort((a, b) => b.amount - a.amount);

  const transfers: SettlementTransfer[] = [];
  let ci = 0;
  let di = 0;
  while (ci < creditors.length && di < debtors.length) {
    const cred = creditors[ci];
    const debt = debtors[di];
    const settled = Math.min(cred.amount, debt.amount);
    if (settled >= 1) {
      transfers.push({ from: debt.id, to: cred.id, amountTwd: settled });
    }
    cred.amount -= settled;
    debt.amount -= settled;
    if (cred.amount <= 0) ci += 1;
    if (debt.amount <= 0) di += 1;
  }

  return { summaries, transfers };
}

export const EXPENSE_CATEGORIES: {
  key: Exclude<ExpenseCategory, 'settlement'>;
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

export const SETTLEMENT_CATEGORY_META = {
  key: 'settlement' as const,
  label: '結清還款',
  dotClass: 'bg-forest',
  barClass: 'bg-forest',
};

export function getExpenseCategoryMeta(key: ExpenseCategory) {
  if (key === 'settlement') return SETTLEMENT_CATEGORY_META;
  return EXPENSE_CATEGORIES.find((c) => c.key === key) ?? EXPENSE_CATEGORIES[5];
}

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
