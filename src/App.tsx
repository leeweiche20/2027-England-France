import { useCallback, useEffect, useState } from 'react';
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
import { OverviewTab } from './components/OverviewTab';
import { DailyTab } from './components/DailyTab';
import { PrepTab } from './components/PrepTab';
import { PocketTab } from './components/PocketTab';
import { GuideTab } from './components/GuideTab';
import { SearchModal } from './components/SearchModal';

type TabKey = 'overview' | 'daily' | 'prep' | 'pocket' | 'guide';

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
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [currentDay, setCurrentDay] = useState<number>(1);
  const [focusEventIndex, setFocusEventIndex] = useState<number | null>(null);
  const [pocketCategory, setPocketCategory] = useState<PocketCategory | 'all'>('all');
  const [pocketHighlight, setPocketHighlight] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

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

  const notify = useCallback((msg: string) => {
    setToast(msg);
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

  const switchTab = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenDay = useCallback((day: number, eventIdx?: number) => {
    setCurrentDay(day);
    setFocusEventIndex(typeof eventIdx === 'number' ? eventIdx : null);
    setActiveTab('daily');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenPocket = useCallback((cat: PocketCategory | 'all', highlightName?: string) => {
    setPocketCategory(cat);
    setPocketHighlight(highlightName ?? null);
    setActiveTab('pocket');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
    <div className="min-h-screen bg-paper text-ink pb-20 md:pb-8">
      {/* Strict 3-Zone Sticky Top Bar */}
      <header className="sticky top-0 z-40 border-b border-rule bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1220px] items-center justify-between gap-8 px-4 md:px-6">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => switchTab('overview')}
            className="font-editorial text-lg font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 hover:text-brass transition-colors"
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

          {/* Zone 3: 1 primary search action */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-rule bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-ink whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5" />
            <span>搜尋</span>
            <kbd className="hidden sm:inline font-data text-[10px] text-ink-muted">⌘K</kbd>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="mx-auto max-w-[1220px] px-4 py-6 md:px-6 md:py-8">
        {activeTab === 'overview' && (
          <OverviewTab
            onOpenDay={(d) => handleOpenDay(d)}
            onOpenPrep={() => switchTab('prep')}
            visitedStops={visitedStops}
          />
        )}

        {activeTab === 'daily' && (
          <DailyTab
            currentDay={currentDay}
            onSelectDay={setCurrentDay}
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
            }}
            favoriteIds={favoritePocketIds}
            onToggleFavorite={handleToggleFavorite}
            onOpenDay={(d) => handleOpenDay(d)}
            onNotify={notify}
            highlightName={pocketHighlight}
          />
        )}

        {activeTab === 'guide' && <GuideTab onOpenDay={(d) => handleOpenDay(d)} />}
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
