import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Cloud,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { itineraryData } from '../data/itineraryData';
import type { ExchangeRates } from '../services/currency';
import {
  CURRENCY_META,
  EXPENSE_CATEGORIES,
  formatCurrencyAmount,
  PAYMENT_METHODS,
  SCHEMA_LIMITS,
  type ExpenseCategory,
  type ExpenseCurrency,
  type PaymentMethod,
  type TripExpenseItem,
} from '../types/expense';

export interface ExpensePrefill {
  currency: ExpenseCurrency;
  amount: number;
  day: number;
}

type ExpenseFilter = 'all' | 'day' | 'uk' | 'fr';

interface ExpenseDrawerProps {
  open: boolean;
  currentDay: number;
  prefill: ExpensePrefill | null;
  expenses: TripExpenseItem[];
  budgetTwd: number;
  rates: ExchangeRates;
  isCloudSignedIn: boolean;
  onClearPrefill: () => void;
  onSaveExpense: (item: TripExpenseItem, isEdit: boolean) => Promise<void> | void;
  onDeleteExpense: (id: string) => Promise<void> | void;
  onSaveBudget: (budgetTwd: number) => Promise<void> | void;
  onOpenAccount: () => void;
  onClose: () => void;
}

export function ExpenseDrawer({
  open,
  currentDay,
  prefill,
  expenses,
  budgetTwd,
  rates,
  isCloudSignedIn,
  onClearPrefill,
  onSaveExpense,
  onDeleteExpense,
  onSaveBudget,
  onOpenAccount,
  onClose,
}: ExpenseDrawerProps) {
  const [filter, setFilter] = useState<ExpenseFilter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [day, setDay] = useState<number>(currentDay);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [currency, setCurrency] = useState<ExpenseCurrency>(currentDay >= 8 ? 'EUR' : 'GBP');
  const [amountInput, setAmountInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Budget inline edit
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');

  useEffect(() => {
    if (!open) return;
    if (prefill) {
      setEditingId(null);
      setDay(prefill.day);
      setCurrency(prefill.currency);
      setAmountInput(prefill.amount > 0 ? String(prefill.amount) : '');
      setTitle('');
      setCategory('food');
      setPaymentMethod('card');
      setNote('');
      setFormError(null);
      setFormOpen(true);
      onClearPrefill();
    } else if (!formOpen) {
      setDay(currentDay);
      setCurrency(currentDay >= 8 ? 'EUR' : 'GBP');
    }
  }, [open, prefill, currentDay, formOpen, onClearPrefill]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const getRateForCurrency = (cur: ExpenseCurrency): number => {
    if (cur === 'GBP') return rates.gbpToTwd;
    if (cur === 'EUR') return rates.eurToTwd;
    return 1;
  };

  const totals = useMemo(() => {
    let totalTwd = 0;
    let totalGbp = 0;
    let totalEur = 0;
    let totalRawTwd = 0;
    const byCat = new Map<ExpenseCategory, number>();

    for (const e of expenses) {
      totalTwd += e.amountTwd;
      if (e.currency === 'GBP') totalGbp += e.amount;
      else if (e.currency === 'EUR') totalEur += e.amount;
      else totalRawTwd += e.amount;
      byCat.set(e.category, (byCat.get(e.category) ?? 0) + e.amountTwd);
    }

    return { totalTwd, totalGbp, totalEur, totalRawTwd, byCat };
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (filter === 'day') return e.day === currentDay;
      if (filter === 'uk') return e.day <= 7;
      if (filter === 'fr') return e.day >= 8;
      return true;
    });
  }, [expenses, filter, currentDay]);

  const filteredTwd = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.amountTwd, 0),
    [filteredExpenses]
  );

  const parsedAmount = useMemo(() => {
    const cleaned = amountInput.replace(/,/g, '').trim();
    const num = Number.parseFloat(cleaned);
    return Number.isFinite(num) && num > 0 ? num : 0;
  }, [amountInput]);

  const previewRate = useMemo(() => {
    if (editingId) {
      const existing = expenses.find((x) => x.id === editingId);
      if (existing && existing.currency === currency) return existing.rateToTwd;
    }
    return getRateForCurrency(currency);
  }, [editingId, expenses, currency, rates]);

  const previewTwd = Math.round(parsedAmount * previewRate);

  const startNewExpense = () => {
    setEditingId(null);
    setDay(currentDay);
    setTitle('');
    setCategory('food');
    setCurrency(currentDay >= 8 ? 'EUR' : 'GBP');
    setAmountInput('');
    setPaymentMethod('card');
    setNote('');
    setFormError(null);
    setFormOpen(true);
  };

  const startEditExpense = (item: TripExpenseItem) => {
    setEditingId(item.id);
    setDay(item.day);
    setTitle(item.title);
    setCategory(item.category);
    setCurrency(item.currency);
    setAmountInput(String(item.amount));
    setPaymentMethod(item.paymentMethod);
    setNote(item.note);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('請輸入消費項目名稱');
      return;
    }
    if (parsedAmount <= 0 || parsedAmount > SCHEMA_LIMITS.maxAmount) {
      setFormError('請輸入有效的正數金額');
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      const nowMs = Date.now();
      const existing = editingId ? expenses.find((x) => x.id === editingId) : null;
      const rateToTwd =
        existing && existing.currency === currency
          ? existing.rateToTwd
          : getRateForCurrency(currency);
      const item: TripExpenseItem = {
        id: editingId ?? `exp-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
        day,
        title: trimmedTitle.slice(0, SCHEMA_LIMITS.expenseTitleMaxLength),
        category,
        currency,
        amount: Math.round(parsedAmount * 100) / 100,
        rateToTwd: Math.round(rateToTwd * 10000) / 10000,
        amountTwd: Math.round(parsedAmount * rateToTwd),
        paymentMethod,
        note: note.trim().slice(0, SCHEMA_LIMITS.expenseNoteMaxLength),
        createdAtMs: existing?.createdAtMs ?? nowMs,
        updatedAtMs: nowMs,
      };
      await onSaveExpense(item, !!editingId);
      setFormOpen(false);
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBudgetClick = async () => {
    const num = Number.parseFloat(budgetInput.replace(/,/g, '').trim());
    const nextBudget = Number.isFinite(num) && num >= 0 ? Math.min(SCHEMA_LIMITS.maxBudgetTwd, Math.round(num)) : 0;
    await onSaveBudget(nextBudget);
    setEditingBudget(false);
  };

  if (!open) return null;

  const budgetPct = budgetTwd > 0 ? Math.min(100, (totals.totalTwd / budgetTwd) * 100) : 0;
  const isOverBudget = budgetTwd > 0 && totals.totalTwd > budgetTwd;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0e1522]/45 backdrop-blur-[2px] md:items-stretch md:justify-end"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-drawer-title"
        className="flex max-h-[90dvh] w-full flex-col rounded-t-2xl border-t border-rule bg-surface shadow-2xl animate-panel pb-safe md:h-full md:max-h-none md:max-w-md md:rounded-none md:rounded-l-2xl md:border-l md:border-t-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rule px-5 py-4 shrink-0">
          <div>
            <h3 id="expense-drawer-title" className="font-editorial text-lg font-semibold text-ink">
              旅費記帳
            </h3>
            <p className="text-xs text-ink-muted">
              {isCloudSignedIn ? '已連線雲端同步' : '目前僅存此裝置'} · 匯率{' '}
              {rates.isFallback ? '參考值' : rates.date}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {!formOpen && (
              <button
                type="button"
                onClick={startNewExpense}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brass"
              >
                <Plus className="h-3.5 w-3.5" />
                新增
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉旅費記帳"
              className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Cloud hint for signed-out users */}
          {!isCloudSignedIn && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccount();
              }}
              className="flex w-full items-center justify-between rounded-lg border border-rule bg-paper px-3.5 py-2 text-left text-xs text-ink-secondary transition-colors hover:border-brass hover:text-ink"
            >
              <span className="inline-flex items-center gap-1.5">
                <Cloud className="h-3.5 w-3.5 text-brass" />
                登入 Google 即可跨裝置即時同步帳本
              </span>
              <span className="font-medium text-brass">登入</span>
            </button>
          )}

          {/* Total Summary Card */}
          <div className="rounded-xl border border-rule bg-paper p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-ink-muted">累計總花費（折合台幣）</span>
              <span className="font-data text-xs text-ink-muted tabular-nums">
                {expenses.length} 筆
              </span>
            </div>
            <div className="mt-1 font-data text-3xl font-bold tracking-tight text-ink tabular-nums">
              NT$ {totals.totalTwd.toLocaleString('en-US')}
            </div>

            {/* Currency Breakdown */}
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-data text-xs text-ink-secondary tabular-nums">
              {totals.totalGbp > 0 && <span>英鎊 {formatCurrencyAmount(totals.totalGbp, 'GBP')}</span>}
              {totals.totalEur > 0 && <span>歐元 {formatCurrencyAmount(totals.totalEur, 'EUR')}</span>}
              {totals.totalRawTwd > 0 && (
                <span>台幣 {formatCurrencyAmount(totals.totalRawTwd, 'TWD')}</span>
              )}
              {expenses.length === 0 && <span className="font-sans text-ink-muted">尚未新增任何消費</span>}
            </div>

            {/* Optional Budget Progress */}
            <div className="mt-3 border-t border-rule pt-3">
              {editingBudget ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-muted shrink-0">預算 NT$</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    placeholder="例如 150000（0 為不設）"
                    className="w-full rounded-lg border border-rule bg-surface px-2.5 py-1.5 font-data text-xs text-ink outline-none focus:border-brass tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSaveBudgetClick()}
                    className="rounded-lg bg-ink p-1.5 text-white hover:bg-brass"
                    aria-label="儲存預算"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBudget(false)}
                    className="rounded-lg p-1.5 text-ink-muted hover:text-ink"
                    aria-label="取消"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className={isOverBudget ? 'font-semibold text-paris' : 'text-ink-muted'}>
                      {budgetTwd > 0
                        ? `預算 NT$ ${budgetTwd.toLocaleString('en-US')}（${
                            isOverBudget
                              ? `超支 NT$ ${(totals.totalTwd - budgetTwd).toLocaleString('en-US')}`
                              : `剩餘 NT$ ${(budgetTwd - totals.totalTwd).toLocaleString('en-US')}`
                          }）`
                        : '尚未設定總預算目標'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setBudgetInput(budgetTwd > 0 ? String(budgetTwd) : '');
                        setEditingBudget(true);
                      }}
                      className="font-medium text-london hover:text-brass"
                    >
                      {budgetTwd > 0 ? '調整' : '設定'}
                    </button>
                  </div>
                  {budgetTwd > 0 && (
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        style={{ width: `${budgetPct}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOverBudget ? 'bg-paris' : 'bg-brass'
                        }`}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Add / Edit Form */}
          {formOpen && (
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="space-y-3.5 rounded-xl border border-brass/35 bg-brass-soft/25 p-4 animate-panel"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-ink">
                  {editingId ? '編輯消費' : '新增消費'}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingId(null);
                  }}
                  className="text-xs text-ink-muted hover:text-ink"
                >
                  取消
                </button>
              </div>

              <div className="grid grid-cols-[100px_1fr] gap-2.5">
                <div>
                  <label className="text-[11px] font-medium text-ink-muted">行程天數</label>
                  <select
                    value={day}
                    onChange={(e) => {
                      const nextDay = Number(e.target.value);
                      setDay(nextDay);
                      if (!editingId) {
                        setCurrency(nextDay >= 8 ? 'EUR' : 'GBP');
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-rule bg-surface px-2.5 py-2 font-data text-xs text-ink outline-none focus:border-brass"
                  >
                    {itineraryData.map((d) => (
                      <option key={d.day} value={d.day}>
                        D{d.day} · {d.date.split('（')[0]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-ink-muted">項目名稱</label>
                  <input
                    type="text"
                    maxLength={SCHEMA_LIMITS.expenseTitleMaxLength}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="例如 Flat Iron 牛排、地鐵"
                    className="mt-1 w-full rounded-lg border border-rule bg-surface px-3 py-2 text-xs text-ink outline-none focus:border-brass"
                  />
                </div>
              </div>

              {/* Currency + Amount */}
              <div>
                <label className="text-[11px] font-medium text-ink-muted">幣別與金額</label>
                <div className="mt-1 flex gap-2">
                  <div className="inline-flex shrink-0 rounded-lg border border-rule bg-surface p-0.5">
                    {(['GBP', 'EUR', 'TWD'] as ExpenseCurrency[]).map((cur) => (
                      <button
                        key={cur}
                        type="button"
                        onClick={() => setCurrency(cur)}
                        className={`rounded-md px-2.5 py-1.5 font-data text-[11px] font-semibold transition-colors ${
                          currency === cur
                            ? 'bg-ink text-white'
                            : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {cur}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-1 items-center gap-1 rounded-lg border border-rule bg-surface px-3 py-1.5 focus-within:border-brass">
                    <span className="font-data text-xs text-ink-muted">
                      {CURRENCY_META[currency].symbol}
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-transparent font-data text-sm font-semibold text-ink outline-none tabular-nums"
                    />
                  </div>
                </div>
                {parsedAmount > 0 && currency !== 'TWD' && (
                  <p className="mt-1 font-data text-[11px] text-brass tabular-nums">
                    自動折合 ≈ NT$ {previewTwd.toLocaleString('en-US')}（匯率 {previewRate.toFixed(2)}）
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="text-[11px] font-medium text-ink-muted">分類</label>
                <div className="mt-1 grid grid-cols-3 gap-1.5">
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setCategory(cat.key)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11.5px] font-medium transition-colors ${
                        category === cat.key
                          ? 'border-brass bg-surface text-ink'
                          : 'border-rule bg-surface/70 text-ink-secondary hover:text-ink'
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${cat.dotClass}`} />
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="text-[11px] font-medium text-ink-muted">付款方式</label>
                <div className="mt-1 inline-flex w-full rounded-lg border border-rule bg-surface p-0.5">
                  {PAYMENT_METHODS.map((pm) => (
                    <button
                      key={pm.key}
                      type="button"
                      onClick={() => setPaymentMethod(pm.key)}
                      className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                        paymentMethod === pm.key
                          ? 'bg-surface-muted font-semibold text-ink'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="text-[11px] font-medium text-ink-muted">備註（選填）</label>
                <input
                  type="text"
                  maxLength={SCHEMA_LIMITS.expenseNoteMaxLength}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="例如 兩人合計、含 12.5% 服務費"
                  className="mt-1 w-full rounded-lg border border-rule bg-surface px-3 py-2 text-xs text-ink outline-none focus:border-brass"
                />
              </div>

              {formError && <p className="text-xs font-medium text-paris">{formError}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[40px] rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brass disabled:opacity-60"
              >
                {saving ? '儲存中…' : editingId ? '儲存變更' : '記下這筆花費'}
              </button>
            </form>
          )}

          {/* Category Breakdown (only when expenses exist) */}
          {totals.totalTwd > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-ink-muted">分類占比</h4>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                {EXPENSE_CATEGORIES.map((cat) => {
                  const val = totals.byCat.get(cat.key) ?? 0;
                  if (val <= 0) return null;
                  return (
                    <div
                      key={cat.key}
                      style={{ width: `${(val / totals.totalTwd) * 100}%` }}
                      title={`${cat.label}：NT$ ${val.toLocaleString('en-US')}`}
                      className={cat.barClass}
                    />
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-secondary tabular-nums">
                {EXPENSE_CATEGORIES.map((cat) => {
                  const val = totals.byCat.get(cat.key) ?? 0;
                  if (val <= 0) return null;
                  return (
                    <span key={cat.key} className="inline-flex items-center gap-1">
                      <span className={`h-2 w-2 rounded-full ${cat.dotClass}`} />
                      {cat.label} NT$ {val.toLocaleString('en-US')}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Filter Strip + Expense List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-lg bg-surface-muted p-0.5">
                {(
                  [
                    { key: 'all', label: '全部' },
                    { key: 'day', label: `D${currentDay}` },
                    { key: 'uk', label: '倫敦' },
                    { key: 'fr', label: '巴黎' },
                  ] as { key: ExpenseFilter; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFilter(opt.key)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      filter === opt.key
                        ? 'bg-surface text-ink shadow-xs'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="font-data text-xs text-ink-muted tabular-nums">
                小計 NT$ {filteredTwd.toLocaleString('en-US')}
              </span>
            </div>

            {filteredExpenses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-rule py-8 text-center text-xs text-ink-muted">
                此篩選條件目前沒有消費紀錄
              </div>
            ) : (
              <div className="divide-y divide-rule rounded-xl border border-rule bg-surface">
                {filteredExpenses.map((item) => {
                  const catMeta = EXPENSE_CATEGORIES.find((c) => c.key === item.category);
                  const pmLabel =
                    PAYMENT_METHODS.find((p) => p.key === item.paymentMethod)?.label ?? '';
                  return (
                    <div key={item.id} className="flex items-start justify-between gap-3 px-3.5 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${catMeta?.dotClass ?? 'bg-ink-muted'}`}
                          />
                          <span className="truncate text-sm font-medium text-ink">{item.title}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-muted tabular-nums">
                          <span className="font-data font-medium text-brass">D{item.day}</span>
                          <span>{catMeta?.label}</span>
                          <span>{pmLabel}</span>
                          {item.currency !== 'TWD' && (
                            <span className="font-data">
                              @{item.rateToTwd.toFixed(2)}
                            </span>
                          )}
                        </div>
                        {item.note && (
                          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.note}</p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <div className="text-right tabular-nums">
                          <div className="font-data text-sm font-semibold text-ink">
                            {formatCurrencyAmount(item.amount, item.currency)}
                          </div>
                          {item.currency !== 'TWD' && (
                            <div className="font-data text-[11px] text-ink-muted">
                              ≈ NT$ {item.amountTwd.toLocaleString('en-US')}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEditExpense(item)}
                            aria-label={`編輯 ${item.title}`}
                            className="rounded p-1 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteExpense(item.id)}
                            aria-label={`刪除 ${item.title}`}
                            className="rounded p-1 text-ink-muted transition-colors hover:bg-paris-soft hover:text-paris"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
