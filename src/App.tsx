import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Compass,
  LayoutGrid,
  Map as MapIcon,
  Printer,
  Search,
  Utensils,
} from 'lucide-react';
import {
  defaultReservationMemos,
  type ChecklistItem,
  type PocketCategory,
  type ReservationMemo,
} from './data/itineraryData';
import { getTripDayNumber } from './utils/tripTime';
import { OverviewTab } from './components/OverviewTab';
import { DailyTab } from './components/DailyTab';
import { PrepTab } from './components/PrepTab';
import { PocketTab } from './components/PocketTab';
import { GuideTab } from './components/GuideTab';
import { SearchModal } from './components/SearchModal';
import { OfflineBanner } from './components/OfflineBanner';
import { CurrencyDrawer } from './components/CurrencyDrawer';
import {
  loadWeatherBundle,
  readCachedWeather,
  type WeatherBundle,
} from './services/weather';
import {
  FALLBACK_RATES,
  loadExchangeRates,
  readCachedRates,
  type ExchangeRates,
  type ForeignCurrency,
} from './services/currency';

type TabKey = 'overview' | 'daily' | 'prep' | 'pocket' | 'guide';

const VALID_TABS: TabKey[] = ['overview', 'daily', 'prep', 'pocket', 'guide'];
const VALID_POCKET_CATS: (PocketCategory | 'all')[] = [
  'all',
  'attr',
  'uk-rest',
  'uk-cafe',
  'fr-rest',
  'fr-cafe',
  'fr-bakery',
];

interface ParsedRoute {
  tab: TabKey;
  day: number;
  pocketCat: PocketCategory | 'all';
  hadExplicitHash: boolean;
}

function parseHashRoute(hash: string, todayDay: number | null): ParsedRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    if (todayDay !== null) {
      return { tab: 'daily', day: todayDay, pocketCat: 'all', hadExplicitHash: false };
    }
    return { tab: 'overview', day: 1, pocketCat: 'all', hadExplicitHash: false };
  }

  const [rawTab, rawParam] = cleaned.split('/');
  const tabKey = rawTab?.toLowerCase() as TabKey;

  if (!VALID_TABS.includes(tabKey)) {
    return { tab: 'overview', day: todayDay ?? 1, pocketCat: 'all', hadExplicitHash: false };
  }

  if (tabKey === 'daily') {
    const parsedDay = Number.parseInt(rawParam ?? '', 10);
    const validDay =
      Number.isInteger(parsedDay) && parsedDay >= 1 && parsedDay <= 15
        ? parsedDay
        : todayDay ?? 1;
    return { tab: 'daily', day: validDay, pocketCat: 'all', hadExplicitHash: true };
  }

  if (tabKey === 'pocket') {
    const cat = (rawParam ?? 'all') as PocketCategory | 'all';
    const validCat = VALID_POCKET_CATS.includes(cat) ? cat : 'all';
    return { tab: 'pocket', day: todayDay ?? 1, pocketCat: validCat, hadExplicitHash: true };
  }

  return { tab: tabKey, day: todayDay ?? 1, pocketCat: 'all', hadExplicitHash: true };
}

function buildHashRoute(
  tab: TabKey,
  day: number,
  pocketCat: PocketCategory | 'all'
): string {
  if (tab === 'daily') return `#daily/${day}`;
  if (tab === 'pocket') return pocketCat === 'all' ? '#pocket' : `#pocket/${pocketCat}`;
  return `#${tab}`;
}

const NAV_ITEMS: { key: TabKey; label: string; shortLabel: string; icon: typeof LayoutGrid }[] = [
  { key: 'overview', label: '總覽', shortLabel: '總覽', icon: LayoutGrid },
  { key: 'daily', label: '每日行程', shortLabel: '每日', icon: MapIcon },
  { key: 'prep', label: '準備與搶票', shortLabel: '搶票', icon: CalendarClock },
  { key: 'pocket', label: '口袋美食', shortLabel: '美食', icon: Utensils },
  { key: 'guide', label: '實戰指南', shortLabel: '指南', icon: Compass },
];

const LS_KEYS = {
  checks: 'uk_fr_2027_checks_v2',
  customChecks: 'uk_fr_2027_custom_checks_v2',
  visited: 'uk_fr_2027_visited_stops_v2',
  favorites: 'uk_fr_2027_favorites_v2',
  memos: 'uk_fr_2027_memos_v2',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  const initialRef = useRef<ParsedRoute | null>(null);
  if (initialRef.current === null) {
    const initialToday = getTripDayNumber();
    initialRef.current = parseHashRoute(
      typeof window !== 'undefined' ? window.location.hash : '',
      initialToday
    );
  }

  const [now, setNow] = useState<Date>(() => new Date());
  const todayTripDay = useMemo(() => getTripDayNumber(now), [now]);

  const [activeTab, setActiveTab] = useState<TabKey>(initialRef.current.tab);
  const [currentDay, setCurrentDay] = useState<number>(initialRef.current.day);
  const [focusEventIndex, setFocusEventIndex] = useState<number | null>(null);
  const [pocketCategory, setPocketCategory] = useState<PocketCategory | 'all'>(
    initialRef.current.pocketCat
  );
  const [pocketHighlight, setPocketHighlight] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherBundle | null>(() => readCachedWeather());
  const [fxRates, setFxRates] = useState<ExchangeRates>(() => readCachedRates() ?? FALLBACK_RATES);
  const [fxRefreshing, setFxRefreshing] = useState<boolean>(false);
  const [currencyOpen, setCurrencyOpen] = useState<boolean>(false);
  const [currencyDefault, setCurrencyDefault] = useState<ForeignCurrency>('GBP');

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() =>
    readStorage(LS_KEYS.checks, readStorage('uk_fr_2027_clean_v16_compact_checklist', {}))
  );
  const [customItems, setCustomItems] = useState<ChecklistItem[]>(() =>
    readStorage(LS_KEYS.customChecks, [])
  );
  const [visitedStops, setVisitedStops] = useState<Record<string, boolean>>(() =>
    readStorage(LS_KEYS.visited, {})
  );
  const [favoritePocketIds, setFavoritePocketIds] = useState<Record<string, boolean>>(() =>
    readStorage(LS_KEYS.favorites, {})
  );
  const [memos, setMemos] = useState<ReservationMemo[]>(() =>
    readStorage(LS_KEYS.memos, defaultReservationMemos)
  );

  useEffect(() => writeStorage(LS_KEYS.checks, checkedMap), [checkedMap]);
  useEffect(() => writeStorage(LS_KEYS.customChecks, customItems), [customItems]);
  useEffect(() => writeStorage(LS_KEYS.visited, visitedStops), [visitedStops]);
  useEffect(() => writeStorage(LS_KEYS.favorites, favoritePocketIds), [favoritePocketIds]);
  useEffect(() => writeStorage(LS_KEYS.memos, memos), [memos]);

  // Periodically refresh local clock & re-check date on window focus
  useEffect(() => {
    const syncClock = () => setNow(new Date());
    const timer = window.setInterval(syncClock, 60000);
    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', syncClock);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', syncClock);
    };
  }, []);

  // Load live weather & exchange rates in background (cached offline)
  useEffect(() => {
    let active = true;
    void loadWeatherBundle().then((bundle) => {
      if (active && bundle) setWeatherData(bundle);
    });
    void loadExchangeRates().then((rates) => {
      if (active) setFxRates(rates);
    });
    return () => {
      active = false;
    };
  }, []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const handleRefreshRates = useCallback(async () => {
    setFxRefreshing(true);
    try {
      const next = await loadExchangeRates(true);
      setFxRates(next);
      notify(next.isFallback ? '目前無法連線，保留參考匯率' : `已更新匯率（${next.date}）`);
    } finally {
      setFxRefreshing(false);
    }
  }, [notify]);

  const handleOpenCurrency = useCallback((preferred?: ForeignCurrency) => {
    if (preferred) setCurrencyDefault(preferred);
    setCurrencyOpen(true);
  }, []);

  // Replace initial URL hash when auto-opening today's itinerary (no explicit hash)
  useEffect(() => {
    const init = initialRef.current;
    if (init && !init.hadExplicitHash && init.tab === 'daily') {
      const targetHash = buildHashRoute('daily', init.day, 'all');
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    }
  }, []);

  const pushHash = useCallback((nextHash: string) => {
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  // Listen to browser Back / Forward and direct hash changes
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash, getTripDayNumber());
      setActiveTab(parsed.tab);
      if (parsed.tab === 'daily') {
        setCurrentDay(parsed.day);
      } else if (parsed.tab === 'pocket') {
        setPocketCategory(parsed.pocketCat);
        setPocketHighlight(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);



  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Global keyboard shortcut for search (Cmd+K / Ctrl+K / '/')
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !isTyping && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  const switchTab = useCallback(
    (tab: TabKey) => {
      setActiveTab(tab);
      pushHash(buildHashRoute(tab, currentDay, pocketCategory));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentDay, pocketCategory, pushHash]
  );

  const handleSelectDay = useCallback(
    (day: number) => {
      setCurrentDay(day);
      pushHash(buildHashRoute('daily', day, pocketCategory));
    },
    [pocketCategory, pushHash]
  );

  const handleOpenDay = useCallback(
    (day: number, eventIdx?: number) => {
      setCurrentDay(day);
      setFocusEventIndex(typeof eventIdx === 'number' ? eventIdx : null);
      setActiveTab('daily');
      pushHash(buildHashRoute('daily', day, pocketCategory));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pocketCategory, pushHash]
  );

  const handleOpenPocket = useCallback(
    (cat: PocketCategory | 'all', highlightName?: string) => {
      setPocketCategory(cat);
      setPocketHighlight(highlightName ?? null);
      setActiveTab('pocket');
      pushHash(buildHashRoute('pocket', currentDay, cat));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentDay, pushHash]
  );

  const handleToggleVisited = useCallback((stopKey: string) => {
    setVisitedStops((prev) => ({ ...prev, [stopKey]: !prev[stopKey] }));
  }, []);

  const handleToggleCheck = useCallback((id: string) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleResetChecks = useCallback(() => {
    setCheckedMap({});
    notify('已重設所有待辦勾選');
  }, [notify]);

  const handleAddCustomItem = useCallback((text: string) => {
    const newItem: ChecklistItem = {
      id: `custom-${Date.now()}`,
      text,
      custom: true,
    };
    setCustomItems((prev) => [...prev, newItem]);
  }, []);

  const handleRemoveCustomItem = useCallback((id: string) => {
    setCustomItems((prev) => prev.filter((it) => it.id !== id));
    setCheckedMap((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const handleToggleFavorite = useCallback(
    (id: string) => {
      setFavoritePocketIds((prev) => {
        const nextVal = !prev[id];
        notify(nextVal ? '已加入口袋收藏' : '已取消收藏');
        return { ...prev, [id]: nextVal };
      });
    },
    [notify]
  );

  const handleUpdateMemo = useCallback((id: string, patch: Partial<ReservationMemo>) => {
    setMemos((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  return (
    <div className="min-h-dvh bg-paper text-ink pt-[calc(3.5rem+env(safe-area-inset-top))] pb-20 md:pb-8">
      {/* Strict 3-Zone Fixed Top Bar (safe on iOS/Android mobile & standalone PWA) */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-rule bg-paper pt-safe">
        <div className="mx-auto flex h-14 max-w-[1220px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4 md:gap-8 md:px-6">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => switchTab('overview')}
            className="font-editorial text-base font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 hover:text-brass transition-colors sm:text-lg"
          >
            2027 英法行程
          </button>

          {/* Zone 2: 5 clean single-line text nav links (Desktop) */}
          <nav className="hidden md:flex items-center gap-6" aria-label="主導覽">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => switchTab(item.key)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-brass"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search Action */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-ink whitespace-nowrap shrink-0 sm:gap-2 sm:px-3.5"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span>搜尋</span>
            <kbd className="hidden sm:inline font-data text-[10px] text-ink-muted">⌘K</kbd>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="mx-auto max-w-[1220px] px-4 py-6 md:px-6 md:py-8">
        {activeTab === 'overview' && (
          <OverviewTab
            todayTripDay={todayTripDay}
            weather={weatherData}
            onOpenDay={(d) => handleOpenDay(d)}
            onOpenPrep={() => switchTab('prep')}
            visitedStops={visitedStops}
          />
        )}

        {activeTab === 'daily' && (
          <DailyTab
            currentDay={currentDay}
            todayTripDay={todayTripDay}
            now={now}
            weather={weatherData}
            onSelectDay={handleSelectDay}
            focusEventIndex={focusEventIndex}
            onClearFocusEvent={() => setFocusEventIndex(null)}
            visitedStops={visitedStops}
            onToggleVisited={handleToggleVisited}
            favoritePocketIds={favoritePocketIds}
            onOpenPocket={(cat) => handleOpenPocket(cat)}
            onNotify={notify}
          />
        )}

        {activeTab === 'prep' && (
          <PrepTab
            checkedMap={checkedMap}
            onToggleCheck={handleToggleCheck}
            onResetChecks={handleResetChecks}
            customItems={customItems}
            onAddCustomItem={handleAddCustomItem}
            onRemoveCustomItem={handleRemoveCustomItem}
            memos={memos}
            onUpdateMemo={handleUpdateMemo}
            onOpenDay={(d) => handleOpenDay(d)}
            onNotify={notify}
          />
        )}

        {activeTab === 'pocket' && (
          <PocketTab
            selectedCategory={pocketCategory}
            onCategoryChange={(cat) => {
              setPocketCategory(cat);
              setPocketHighlight(null);
              pushHash(buildHashRoute('pocket', currentDay, cat));
            }}
            favoriteIds={favoritePocketIds}
            onToggleFavorite={handleToggleFavorite}
            onOpenDay={(d) => handleOpenDay(d)}
            onOpenCurrency={handleOpenCurrency}
            onNotify={notify}
            highlightName={pocketHighlight}
          />
        )}

        {activeTab === 'guide' && (
          <GuideTab
            onOpenDay={(d) => handleOpenDay(d)}
            onOpenCurrency={() => handleOpenCurrency(currentDay >= 8 ? 'EUR' : 'GBP')}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mx-auto mt-8 max-w-[1220px] border-t border-rule px-4 py-6 md:px-6 no-print">
        <div className="flex flex-col items-start justify-between gap-3 text-xs text-ink-muted sm:flex-row sm:items-center">
          <span>2027 英國・法國 15 天 14 夜行程手冊 · 2027.09.25 — 10.09 · 個人備忘僅存於此瀏覽器</span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            <Printer className="h-3.5 w-3.5" />
            列印 / 儲存 PDF
          </button>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Thumb Navigation Bar (5 tabs, compact height <= 15% cap) */}
      <nav
        className="mobile-bottom-nav fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-rule bg-surface/95 backdrop-blur-md pb-safe md:hidden"
        aria-label="行動版導覽"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => switchTab(item.key)}
              className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors ${
                isActive ? 'text-brass' : 'text-ink-muted'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Instant Global Search Overlay */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectDay={handleOpenDay}
        onSelectPocket={handleOpenPocket}
        onSelectPrep={() => switchTab('prep')}
      />

      {/* Live Currency Converter Slide-Over / Bottom Sheet */}
      <CurrencyDrawer
        open={currencyOpen}
        defaultCurrency={currencyDefault}
        rates={fxRates}
        refreshing={fxRefreshing}
        onRefresh={() => void handleRefreshRates()}
        onClose={() => setCurrencyOpen(false)}
      />

      {/* Offline Indicator Banner */}
      <OfflineBanner />

      {/* Lightweight Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-ink px-4 py-2 text-xs font-medium text-white shadow-lg animate-panel md:bottom-6"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
