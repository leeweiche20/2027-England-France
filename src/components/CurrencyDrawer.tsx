import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Plus, RefreshCw, X } from 'lucide-react';
import type { ExchangeRates, ForeignCurrency } from '../services/currency';
import type { ExpenseCurrency } from '../types/expense';

interface CurrencyDrawerProps {
  open: boolean;
  defaultCurrency: ForeignCurrency;
  rates: ExchangeRates;
  refreshing: boolean;
  onRefresh: () => void;
  onLogExpense?: (currency: ExpenseCurrency, amount: number) => void;
  onClose: () => void;
}

const FOREIGN_PRESETS = [5, 10, 20, 50, 100];
const TWD_PRESETS = [500, 1000, 2000, 5000, 10000];

export function CurrencyDrawer({
  open,
  defaultCurrency,
  rates,
  refreshing,
  onRefresh,
  onLogExpense,
  onClose,
}: CurrencyDrawerProps) {
  const [currency, setCurrency] = useState<ForeignCurrency>(defaultCurrency);
  const [reverse, setReverse] = useState(false);
  const [amountInput, setAmountInput] = useState<string>('20');

  useEffect(() => {
    if (open) {
      setCurrency(defaultCurrency);
    }
  }, [open, defaultCurrency]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const unitRate = currency === 'GBP' ? rates.gbpToTwd : rates.eurToTwd;
  const symbol = currency === 'GBP' ? '£' : '€';

  const parsedAmount = useMemo(() => {
    const cleaned = amountInput.replace(/,/g, '').trim();
    const num = Number.parseFloat(cleaned);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  }, [amountInput]);

  const convertedText = useMemo(() => {
    if (!reverse) {
      const twd = Math.round(parsedAmount * unitRate);
      return `NT$ ${twd.toLocaleString('en-US')}`;
    }
    const foreign = parsedAmount / unitRate;
    return `${symbol} ${foreign.toLocaleString('en-US', {
      minimumFractionDigits: foreign < 10 ? 2 : 1,
      maximumFractionDigits: foreign < 10 ? 2 : 1,
    })}`;
  }, [parsedAmount, reverse, symbol, unitRate]);

  if (!open) return null;

  const presets = reverse ? TWD_PRESETS : FOREIGN_PRESETS;

  const handleToggleReverse = () => {
    setReverse((prev) => {
      const next = !prev;
      setAmountInput(next ? '1000' : '20');
      return next;
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0e1522]/45 backdrop-blur-[2px] md:items-stretch md:justify-end"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="fx-drawer-title"
        className="flex w-full flex-col rounded-t-2xl border-t border-rule bg-surface shadow-2xl animate-panel pb-safe md:h-full md:max-w-sm md:rounded-none md:rounded-l-2xl md:border-l md:border-t-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rule px-5 py-4">
          <div>
            <h3 id="fx-drawer-title" className="font-editorial text-lg font-semibold text-ink">
              即時匯率換算
            </h3>
            <p className="text-xs text-ink-muted">
              {rates.isFallback ? '離線預設參考匯率' : `參考日期 ${rates.date}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉匯率換算"
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5">
          {/* Currency Toggle + Swap */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-lg bg-surface-muted p-1">
              {(['GBP', 'EUR'] as ForeignCurrency[]).map((cur) => {
                const active = currency === cur;
                return (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {cur === 'GBP' ? '英鎊 GBP' : '歐元 EUR'}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleToggleReverse}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              {reverse ? `TWD → ${currency}` : `${currency} → TWD`}
            </button>
          </div>

          {/* Input */}
          <div>
            <label htmlFor="fx-amount-input" className="text-xs font-medium text-ink-muted">
              輸入金額（{reverse ? '新台幣 TWD' : currency === 'GBP' ? '英鎊 £' : '歐元 €'}）
            </label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-rule bg-paper px-4 py-3 focus-within:border-brass">
              <span className="font-data text-lg font-semibold text-ink-muted">
                {reverse ? 'NT$' : symbol}
              </span>
              <input
                id="fx-amount-input"
                type="text"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="0"
                className="w-full bg-transparent font-data text-2xl font-semibold text-ink outline-none tabular-nums"
              />
            </div>

            {/* Quick Presets */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmountInput(String(val))}
                  className="rounded-md border border-rule bg-surface px-2.5 py-1 font-data text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass tabular-nums"
                >
                  {reverse ? val.toLocaleString('en-US') : `${symbol}${val}`}
                </button>
              ))}
            </div>
          </div>

          {/* Result Card */}
          <div className="rounded-xl border border-brass/30 bg-brass-soft/45 px-5 py-4">
            <div className="text-xs font-medium text-brass">
              換算結果（{reverse ? currency : '新台幣 TWD'}）
            </div>
            <div className="mt-1 font-data text-3xl font-bold tracking-tight text-ink tabular-nums">
              {convertedText}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-ink-secondary">
              <span className="font-data tabular-nums">
                1 {currency} ≈ {unitRate.toFixed(2)} TWD
              </span>
              <button
                type="button"
                disabled={refreshing}
                onClick={onRefresh}
                className="inline-flex items-center gap-1 font-medium text-london transition-colors hover:text-brass disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? '更新中' : '更新匯率'}
              </button>
            </div>
            {onLogExpense && parsedAmount > 0 && (
              <button
                type="button"
                onClick={() => {
                  const targetCurrency: ExpenseCurrency = reverse ? 'TWD' : currency;
                  onLogExpense(targetCurrency, parsedAmount);
                }}
                className="mt-3 inline-flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brass"
              >
                <Plus className="h-3.5 w-3.5" />
                將這筆金額加入旅費記帳
              </button>
            )}
          </div>

          <p className="text-[11.5px] leading-relaxed text-ink-muted">
            匯率資料來源為 Frankfurter（自動快取，離線也能換算）。實際刷卡金額依發卡銀行與海外手續費為準。
          </p>
        </div>
      </div>
    </div>
  );
}
