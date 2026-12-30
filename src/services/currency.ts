export type ForeignCurrency = 'GBP' | 'EUR';

export interface ExchangeRates {
  gbpToTwd: number;
  eurToTwd: number;
  date: string;
  fetchedAt: number;
  isFallback?: boolean;
}

const FX_LS_KEY = 'uk_fr_2027_fx_v1';
const FX_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

export const FALLBACK_RATES: ExchangeRates = {
  gbpToTwd: 42.2,
  eurToTwd: 35.2,
  date: '預設參考',
  fetchedAt: 0,
  isFallback: true,
};

interface FrankfurterRateRow {
  date: string;
  base: string;
  quote: string;
  rate: number;
}

export function readCachedRates(): ExchangeRates | null {
  try {
    const raw = localStorage.getItem(FX_LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ExchangeRates;
  } catch {
    return null;
  }
}

export async function loadExchangeRates(force = false): Promise<ExchangeRates> {
  const cached = readCachedRates();
  if (!force && cached && Date.now() - cached.fetchedAt < FX_TTL_MS && !cached.isFallback) {
    return cached;
  }

  try {
    const [gbpRes, eurRes] = await Promise.all([
      fetch('https://api.frankfurter.dev/v2/rates?base=GBP&quotes=TWD'),
      fetch('https://api.frankfurter.dev/v2/rates?base=EUR&quotes=TWD'),
    ]);

    if (!gbpRes.ok || !eurRes.ok) {
      return cached ?? FALLBACK_RATES;
    }

    const gbpRows = (await gbpRes.json()) as FrankfurterRateRow[];
    const eurRows = (await eurRes.json()) as FrankfurterRateRow[];
    const gbpRow = gbpRows.find((r) => r.quote === 'TWD');
    const eurRow = eurRows.find((r) => r.quote === 'TWD');

    if (!gbpRow?.rate || !eurRow?.rate) {
      return cached ?? FALLBACK_RATES;
    }

    const next: ExchangeRates = {
      gbpToTwd: gbpRow.rate,
      eurToTwd: eurRow.rate,
      date: gbpRow.date || eurRow.date,
      fetchedAt: Date.now(),
      isFallback: false,
    };

    try {
      localStorage.setItem(FX_LS_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }

    return next;
  } catch {
    return cached ?? FALLBACK_RATES;
  }
}
