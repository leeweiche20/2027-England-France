import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Cloud,
  Compass,
  LayoutGrid,
  Map as MapIcon,
  Printer,
  Search,
  Utensils,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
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
import { ExpenseDrawer, type ExpensePrefill } from './components/ExpenseDrawer';
import { AccountSyncDrawer, type SyncStatus } from './components/AccountSyncDrawer';
import { useOnlineStatus } from './hooks/useOnlineStatus';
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
import {
  auth,
  isQuotaExceededError,
  signInWithGoogle,
  signOutUser,
} from './services/firebase';
import {
  createCustomCheck,
  createExpense,
  createSharedExpense,
  deleteCustomCheck,
  deleteExpense,
  deleteSharedExpense,
  mergeExpensesToShared,
  mergeLocalBundleToCloud,
  saveMemo,
  saveSharedBudget,
  saveSharedExtraMembers,
  saveTripBudget,
  saveTripState,
  subscribeCustomChecks,
  subscribeExpenses,
  subscribeMemos,
  subscribeSharedExpenses,
  subscribeSharedSettings,
  subscribeTripSettings,
  subscribeTripState,
  updateExpense,
  updateSharedExpense,
} from './services/tripCloudSync';
import {
  getDefaultMemberForEmail,
  isTripOwnerEmailClient,
  type ExpenseCurrency,
  type TripExpenseItem,
} from './types/expense';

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
  expenses: 'uk_fr_2027_expenses_v1',
  budget: 'uk_fr_2027_budget_v1',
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

  const isOnline = useOnlineStatus();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState<boolean>(false);
  const [merging, setMerging] = useState<boolean>(false);
  const [accountOpen, setAccountOpen] = useState<boolean>(false);
  const [expenseOpen, setExpenseOpen] = useState<boolean>(false);
  const [expensePrefill, setExpensePrefill] = useState<ExpensePrefill | null>(null);
  const [isSharedMember, setIsSharedMember] = useState<boolean>(false);
  const [extraMemberEmails, setExtraMemberEmails] = useState<string[]>([]);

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
  const [expenses, setExpenses] = useState<TripExpenseItem[]>(() =>
    readStorage(LS_KEYS.expenses, [])
  );
  const [budgetTwd, setBudgetTwd] = useState<number>(() =>
    readStorage(LS_KEYS.budget, 0)
  );

  // Refs for debounced cloud writes and latest local values
  const memoTimersRef = useRef<Map<string, number>>(new Map());
  const stateSaveTimerRef = useRef<number | null>(null);
  const checkedRef = useRef(checkedMap);
  const visitedRef = useRef(visitedStops);
  const favsRef = useRef(favoritePocketIds);
  const customItemsRef = useRef(customItems);
  const memosRef = useRef(memos);
  const expensesRef = useRef(expenses);
  const budgetRef = useRef(budgetTwd);
  const userRef = useRef<User | null>(user);
  const isSharedMemberRef = useRef<boolean>(isSharedMember);
  const extraEmailsRef = useRef<string[]>(extraMemberEmails);

  checkedRef.current = checkedMap;
  visitedRef.current = visitedStops;
  favsRef.current = favoritePocketIds;
  customItemsRef.current = customItems;
  memosRef.current = memos;
  expensesRef.current = expenses;
  budgetRef.current = budgetTwd;
  userRef.current = user;
  isSharedMemberRef.current = isSharedMember;
  extraEmailsRef.current = extraMemberEmails;

  useEffect(() => writeStorage(LS_KEYS.checks, checkedMap), [checkedMap]);
  useEffect(() => writeStorage(LS_KEYS.customChecks, customItems), [customItems]);
  useEffect(() => writeStorage(LS_KEYS.visited, visitedStops), [visitedStops]);
  useEffect(() => writeStorage(LS_KEYS.favorites, favoritePocketIds), [favoritePocketIds]);
  useEffect(() => writeStorage(LS_KEYS.memos, memos), [memos]);
  useEffect(() => writeStorage(LS_KEYS.expenses, expenses), [expenses]);
  useEffect(() => writeStorage(LS_KEYS.budget, budgetTwd), [budgetTwd]);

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

  const handleCloudError = useCallback(
    (err: unknown) => {
      if (isQuotaExceededError(err)) {
        setSyncStatus('quota');
        setSyncError('今日免費雲端讀寫額度已達上限');
        notify('今日雲端讀寫額度已達上限，資料仍保存在本機');
      } else {
        setSyncStatus('error');
        setSyncError('雲端同步遇到錯誤，暫時改用本機快取');
      }
    },
    [notify]
  );

  // Firebase Auth Readiness Gate
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setSyncStatus('local');
        setSyncError(null);
        setIsSharedMember(false);
        setExtraMemberEmails([]);
      }
    });
    return unsub;
  }, []);

  // Track offline/online indicator when signed in
  useEffect(() => {
    if (!user) return;
    if (!isOnline) {
      setSyncStatus('offline');
    } else if (syncStatus === 'offline') {
      setSyncStatus('synced');
    }
  }, [isOnline, user, syncStatus]);

  // Real-time Firestore subscriptions (strictly gated on verified authenticated user)
  const cloudUid = user?.emailVerified ? user.uid : null;
  useEffect(() => {
    if (!authReady || !cloudUid) return;

    setSyncStatus(navigator.onLine ? 'connecting' : 'offline');
    setSyncError(null);

    // One-time gentle seed if cloud is completely empty on first login
    void mergeLocalBundleToCloud(
      cloudUid,
      {
        checkedMap: checkedRef.current,
        visitedStops: visitedRef.current,
        favoritePocketIds: favsRef.current,
        customItems: customItemsRef.current,
        memos: memosRef.current,
        expenses: expensesRef.current,
        budgetTwd: budgetRef.current,
      },
      true
    ).catch(handleCloudError);

    const markSynced = () => {
      setSyncStatus((prev) =>
        prev === 'quota' || prev === 'error' ? prev : navigator.onLine ? 'synced' : 'offline'
      );
    };

    const unsubState = subscribeTripState(
      cloudUid,
      (cloudState) => {
        markSynced();
        if (!cloudState) return;
        const nextChecked: Record<string, boolean> = {};
        for (const id of cloudState.checkedIds) nextChecked[id] = true;
        setCheckedMap(nextChecked);

        const nextVisited: Record<string, boolean> = {};
        for (const key of cloudState.visitedStopKeys) nextVisited[key] = true;
        setVisitedStops(nextVisited);

        const nextFavs: Record<string, boolean> = {};
        for (const id of cloudState.favoritePocketIds) nextFavs[id] = true;
        setFavoritePocketIds(nextFavs);
      },
      handleCloudError
    );

    const unsubChecks = subscribeCustomChecks(
      cloudUid,
      (items) => {
        markSynced();
        setCustomItems(items);
      },
      handleCloudError
    );

    const unsubMemos = subscribeMemos(
      cloudUid,
      (overlays) => {
        markSynced();
        const byId = new Map(overlays.map((o) => [o.id, o]));
        setMemos(
          defaultReservationMemos.map((base) => {
            const ov = byId.get(base.id);
            if (!ov) return base;
            return { ...base, provider: ov.provider, code: ov.code, notes: ov.notes };
          })
        );
      },
      handleCloudError
    );

    let unsubPersonalExpenses: (() => void) | null = null;
    let unsubPersonalSettings: (() => void) | null = null;
    let unsubSharedExp: (() => void) | null = null;
    let sharedSeeded = false;

    const attachPersonalLedgerFallback = () => {
      setIsSharedMember(false);
      if (unsubPersonalExpenses) return;
      unsubPersonalExpenses = subscribeExpenses(
        cloudUid,
        (items) => {
          markSynced();
          setExpenses(items);
        },
        handleCloudError
      );
      unsubPersonalSettings = subscribeTripSettings(
        cloudUid,
        (settings) => {
          markSynced();
          if (settings) setBudgetTwd(settings.budgetTwd);
        },
        handleCloudError
      );
    };

    const unsubSharedMeta = subscribeSharedSettings(
      (settings) => {
        markSynced();
        setIsSharedMember(true);
        setExtraMemberEmails(settings?.extraMemberEmails ?? []);
        if (settings) setBudgetTwd(settings.budgetTwd);

        if (!unsubSharedExp) {
          if (!sharedSeeded && isTripOwnerEmailClient(user?.email)) {
            sharedSeeded = true;
            void mergeExpensesToShared(
              cloudUid,
              user?.email ?? '',
              expensesRef.current,
              budgetRef.current,
              true
            ).catch(handleCloudError);
          }
          unsubSharedExp = subscribeSharedExpenses(
            (items) => {
              markSynced();
              setExpenses(items);
            },
            handleCloudError
          );
        }
      },
      (err) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
          attachPersonalLedgerFallback();
        } else {
          handleCloudError(err);
        }
      }
    );

    return () => {
      unsubState();
      unsubChecks();
      unsubMemos();
      unsubSharedMeta();
      if (unsubSharedExp) unsubSharedExp();
      if (unsubPersonalExpenses) unsubPersonalExpenses();
      if (unsubPersonalSettings) unsubPersonalSettings();
      if (stateSaveTimerRef.current !== null) {
        window.clearTimeout(stateSaveTimerRef.current);
        stateSaveTimerRef.current = null;
      }
      memoTimersRef.current.forEach((t) => window.clearTimeout(t));
      memoTimersRef.current.clear();
    };
  }, [authReady, cloudUid, user?.email, handleCloudError]);

  const scheduleCloudStateSave = useCallback(
    (
      nextChecked: Record<string, boolean>,
      nextVisited: Record<string, boolean>,
      nextFavs: Record<string, boolean>
    ) => {
      const uid = userRef.current?.emailVerified ? userRef.current.uid : null;
      if (!uid) return;
      if (stateSaveTimerRef.current !== null) {
        window.clearTimeout(stateSaveTimerRef.current);
      }
      stateSaveTimerRef.current = window.setTimeout(() => {
        stateSaveTimerRef.current = null;
        void saveTripState(
          uid,
          Object.keys(nextChecked).filter((k) => nextChecked[k]),
          Object.keys(nextVisited).filter((k) => nextVisited[k]),
          Object.keys(nextFavs).filter((k) => nextFavs[k])
        ).catch(handleCloudError);
      }, 450);
    },
    [handleCloudError]
  );

  const handleSignIn = useCallback(async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      notify('已登入 Google 帳戶，開始同步雲端資料');
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        notify('登入失敗，請稍後再試或檢查網域設定');
      }
    } finally {
      setSigningIn(false);
    }
  }, [notify]);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    notify('已登出，資料仍保留於此瀏覽器');
  }, [notify]);

  const handleMergeLocalToCloud = useCallback(async () => {
    const uid = userRef.current?.emailVerified ? userRef.current.uid : null;
    const email = userRef.current?.email ?? '';
    if (!uid) return;
    setMerging(true);
    try {
      const res = await mergeLocalBundleToCloud(
        uid,
        {
          checkedMap: checkedRef.current,
          visitedStops: visitedRef.current,
          favoritePocketIds: favsRef.current,
          customItems: customItemsRef.current,
          memos: memosRef.current,
          expenses: isSharedMemberRef.current ? [] : expensesRef.current,
          budgetTwd: isSharedMemberRef.current ? 0 : budgetRef.current,
        },
        false
      );
      let totalMerged = res.mergedCount;
      if (isSharedMemberRef.current) {
        const sharedRes = await mergeExpensesToShared(
          uid,
          email,
          expensesRef.current,
          budgetRef.current,
          false
        );
        totalMerged += sharedRes.mergedCount;
      }
      notify(totalMerged > 0 ? `已合併至雲端（${totalMerged} 項）` : '雲端已是最新狀態');
    } catch (err) {
      handleCloudError(err);
    } finally {
      setMerging(false);
    }
  }, [handleCloudError, notify]);

  const handleSaveExtraMembers = useCallback(
    async (emails: string[]) => {
      const uid = userRef.current?.emailVerified ? userRef.current.uid : null;
      if (!uid) return;
      try {
        await saveSharedExtraMembers(uid, budgetRef.current, emails);
        setExtraMemberEmails(emails);
        notify('已更新共用帳本成員名單');
      } catch (err) {
        handleCloudError(err);
      }
    },
    [handleCloudError, notify]
  );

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

  const handleOpenExpenses = useCallback((day?: number) => {
    if (typeof day === 'number') setExpensePrefill(null);
    setExpenseOpen(true);
  }, []);

  const handleLogExpenseFromCurrency = useCallback(
    (currency: ExpenseCurrency, amount: number) => {
      setCurrencyOpen(false);
      setExpensePrefill({ currency, amount, day: currentDay });
      setExpenseOpen(true);
    },
    [currentDay]
  );

  const handleSaveExpense = useCallback(
    async (item: TripExpenseItem, isEdit: boolean) => {
      setExpenses((prev) => {
        const next = isEdit ? prev.map((e) => (e.id === item.id ? item : e)) : [item, ...prev];
        return [...next].sort((a, b) => b.day - a.day || b.createdAtMs - a.createdAtMs);
      });
      const uid = userRef.current?.emailVerified ? userRef.current.uid : null;
      const email = userRef.current?.email ?? '';
      if (uid) {
        try {
          if (isSharedMemberRef.current) {
            if (isEdit) await updateSharedExpense(uid, email, item);
            else await createSharedExpense(uid, email, item);
          } else {
            if (isEdit) await updateExpense(uid, item);
            else await createExpense(uid, item);
          }
        } catch (err) {
          handleCloudError(err);
        }
      }
      notify(isEdit ? '已更新消費紀錄' : `已記帳：${item.title}`);
    },
    [handleCloudError, notify]
  );

  const handleDeleteExpense = useCallback(
    async (id: string) => {
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      const uid = userRef.current?.emailVerified ? userRef.current.uid : null;
      if (uid) {
        try {
          if (isSharedMemberRef.current) await deleteSharedExpense(id);
          else await deleteExpense(uid, id);
        } catch (err) {
          handleCloudError(err);
        }
      }
      notify('已刪除消費紀錄');
    },
    [handleCloudError, notify]
  );

  const handleSaveBudget = useCallback(
    async (nextBudget: number) => {
      setBudgetTwd(nextBudget);
      const uid = userRef.current?.emailVerified ? userRef.current.uid : null;
      const email = userRef.current?.email ?? '';
      if (uid) {
        try {
          if (isSharedMemberRef.current) {
            await saveSharedBudget(
              uid,
              nextBudget,
              extraEmailsRef.current,
              isTripOwnerEmailClient(email)
            );
          } else {
            await saveTripBudget(uid, nextBudget);
          }
        } catch (err) {
          handleCloudError(err);
        }
      }
      notify(nextBudget > 0 ? `已設定預算 NT$ ${nextBudget.toLocaleString('en-US')}` : '已清除預算目標');
    },
    [handleCloudError, notify]
  );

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

  const handleToggleVisited = useCallback(
    (stopKey: string) => {
      setVisitedStops((prev) => {
        const next = { ...prev, [stopKey]: !prev[stopKey] };
        scheduleCloudStateSave(checkedRef.current, next, favsRef.current);
        return next;
      });
    },
    [scheduleCloudStateSave]
  );

  const handleToggleCheck = useCallback(
    (id: string) => {
      setCheckedMap((prev) => {
        const next = { ...prev, [id]: !prev[id] };
        scheduleCloudStateSave(next, visitedRef.current, favsRef.current);
        return next;
      });
    },
    [scheduleCloudStateSave]
  );

  const handleResetChecks = useCallback(() => {
    setCheckedMap({});
    scheduleCloudStateSave({}, visitedRef.current, favsRef.current);
    notify('已重設所有待辦勾選');
  }, [notify, scheduleCloudStateSave]);

  const handleAddCustomItem = useCallback(
    (text: string) => {
      const id = `custom-${Date.now()}`;
      const newItem: ChecklistItem = { id, text, custom: true };
      setCustomItems((prev) => [...prev, newItem]);
      const uid = userRef.current?.emailVerified ? userRef.current.uid : null;
      if (uid) {
        void createCustomCheck(uid, id, text).catch(handleCloudError);
      }
    },
    [handleCloudError]
  );

  const handleRemoveCustomItem = useCallback(
    (id: string) => {
      setCustomItems((prev) => prev.filter((it) => it.id !== id));
      setCheckedMap((prev) => {
        const next = { ...prev };
        delete next[id];
        scheduleCloudStateSave(next, visitedRef.current, favsRef.current);
        return next;
      });
      const uid = userRef.current?.emailVerified ? userRef.current.uid : null;
      if (uid) {
        void deleteCustomCheck(uid, id).catch(handleCloudError);
      }
    },
    [handleCloudError, scheduleCloudStateSave]
  );

  const handleToggleFavorite = useCallback(
    (id: string) => {
      setFavoritePocketIds((prev) => {
        const nextVal = !prev[id];
        const next = { ...prev, [id]: nextVal };
        notify(nextVal ? '已加入口袋收藏' : '已取消收藏');
        scheduleCloudStateSave(checkedRef.current, visitedRef.current, next);
        return next;
      });
    },
    [notify, scheduleCloudStateSave]
  );

  const handleUpdateMemo = useCallback(
    (id: string, patch: Partial<ReservationMemo>) => {
      setMemos((prev) => {
        const next = prev.map((m) => (m.id === id ? { ...m, ...patch } : m));
        const target = next.find((m) => m.id === id);
        const uid = userRef.current?.emailVerified ? userRef.current.uid : null;
        if (uid && target) {
          const prevTimer = memoTimersRef.current.get(id);
          if (prevTimer !== undefined) window.clearTimeout(prevTimer);
          const timer = window.setTimeout(() => {
            memoTimersRef.current.delete(id);
            void saveMemo(uid, target).catch(handleCloudError);
          }, 1000);
          memoTimersRef.current.set(id, timer);
        }
        return next;
      });
    },
    [handleCloudError]
  );

  const spendingExpenses = useMemo(
    () => expenses.filter((e) => e.category !== 'settlement'),
    [expenses]
  );

  const totalExpenseTwd = useMemo(
    () => spendingExpenses.reduce((sum, e) => sum + e.amountTwd, 0),
    [spendingExpenses]
  );

  const currentDayExpenseTwd = useMemo(
    () =>
      spendingExpenses
        .filter((e) => e.day === currentDay)
        .reduce((sum, e) => sum + e.amountTwd, 0),
    [spendingExpenses, currentDay]
  );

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

          {/* Zone 3: Cloud Sync Account + Search Action */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label={user ? '雲端同步與帳戶' : '登入雲端同步'}
              className="relative inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-rule bg-surface px-2 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-ink shrink-0"
            >
              {user ? (
                <>
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-5 w-5 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brass-soft text-[11px] font-semibold text-brass">
                      {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-surface ${
                      syncStatus === 'synced'
                        ? 'bg-forest'
                        : syncStatus === 'error' || syncStatus === 'quota'
                        ? 'bg-paris'
                        : 'bg-brass'
                    }`}
                  />
                </>
              ) : (
                <Cloud className="h-4 w-4" />
              )}
            </button>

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
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="mx-auto max-w-[1220px] px-4 py-6 md:px-6 md:py-8">
        {activeTab === 'overview' && (
          <OverviewTab
            todayTripDay={todayTripDay}
            weather={weatherData}
            totalExpenseTwd={totalExpenseTwd}
            expenseCount={spendingExpenses.length}
            budgetTwd={budgetTwd}
            onOpenDay={(d) => handleOpenDay(d)}
            onOpenPrep={() => switchTab('prep')}
            onOpenExpenses={() => handleOpenExpenses()}
            visitedStops={visitedStops}
          />
        )}

        {activeTab === 'daily' && (
          <DailyTab
            currentDay={currentDay}
            todayTripDay={todayTripDay}
            now={now}
            weather={weatherData}
            dayExpenseTwd={currentDayExpenseTwd}
            onSelectDay={handleSelectDay}
            focusEventIndex={focusEventIndex}
            onClearFocusEvent={() => setFocusEventIndex(null)}
            visitedStops={visitedStops}
            onToggleVisited={handleToggleVisited}
            favoritePocketIds={favoritePocketIds}
            onOpenPocket={(cat) => handleOpenPocket(cat)}
            onOpenExpenses={(d) => handleOpenExpenses(d)}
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
          <span>
            2027 英國・法國 15 天 14 夜行程手冊 · 2027.09.25 — 10.09 ·{' '}
            {user ? '已啟用雲端即時同步' : '個人備忘僅存於此瀏覽器'}
          </span>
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
        onLogExpense={handleLogExpenseFromCurrency}
        onClose={() => setCurrencyOpen(false)}
      />

      {/* Travel Expense Tracker Slide-Over / Bottom Sheet */}
      <ExpenseDrawer
        open={expenseOpen}
        currentDay={currentDay}
        defaultPayer={getDefaultMemberForEmail(user?.email)}
        prefill={expensePrefill}
        expenses={expenses}
        budgetTwd={budgetTwd}
        rates={fxRates}
        isCloudSignedIn={!!user}
        isSharedLedger={!!user && isSharedMember}
        onClearPrefill={() => setExpensePrefill(null)}
        onSaveExpense={handleSaveExpense}
        onDeleteExpense={handleDeleteExpense}
        onSaveBudget={handleSaveBudget}
        onOpenAccount={() => setAccountOpen(true)}
        onClose={() => setExpenseOpen(false)}
      />

      {/* Firebase Account & Cross-Device Cloud Sync Drawer */}
      <AccountSyncDrawer
        open={accountOpen}
        user={user}
        authReady={authReady}
        syncStatus={syncStatus}
        signingIn={signingIn}
        merging={merging}
        isSharedMember={isSharedMember}
        extraMemberEmails={extraMemberEmails}
        expenseCount={spendingExpenses.length}
        lastError={syncError}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
        onMergeLocal={() => void handleMergeLocalToCloud()}
        onSaveExtraMembers={handleSaveExtraMembers}
        onOpenExpenses={() => handleOpenExpenses()}
        onClose={() => setAccountOpen(false)}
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
