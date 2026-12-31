import { useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Coins, ExternalLink } from 'lucide-react';
import { pocketData, type PocketCategory } from '../data/itineraryData';
import type { ForeignCurrency } from '../services/currency';

interface PocketTabProps {
  selectedCategory: PocketCategory | 'all';
  onCategoryChange: (cat: PocketCategory | 'all') => void;
  favoriteIds: Record<string, boolean>;
  onToggleFavorite: (id: string) => void;
  onOpenDay: (day: number) => void;
  onOpenCurrency: (defaultCurrency: ForeignCurrency) => void;
  onNotify: (msg: string) => void;
  highlightName?: string | null;
}

type StatusFilter = 'all' | 'scheduled' | 'backup' | 'saved';

const CATEGORY_LABELS: { key: PocketCategory | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'attr', label: '未排入景點' },
  { key: 'uk-rest', label: '倫敦餐廳' },
  { key: 'uk-cafe', label: '倫敦咖啡' },
  { key: 'fr-rest', label: '巴黎餐廳' },
  { key: 'fr-cafe', label: '巴黎咖啡甜點' },
  { key: 'fr-bakery', label: '巴黎麵包甜點' },
];

export function PocketTab({
  selectedCategory,
  onCategoryChange,
  favoriteIds,
  onToggleFavorite,
  onOpenDay,
  onOpenCurrency,
  highlightName,
}: PocketTabProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: pocketData.length };
    pocketData.forEach((p) => {
      counts[p.cat] = (counts[p.cat] ?? 0) + 1;
    });
    return counts;
  }, []);

  const savedCount = useMemo(
    () => pocketData.filter((p) => favoriteIds[p.id]).length,
    [favoriteIds]
  );

  const visibleItems = useMemo(() => {
    return pocketData.filter((item) => {
      if (selectedCategory !== 'all' && item.cat !== selectedCategory) return false;
      if (statusFilter === 'scheduled' && !item.scheduled) return false;
      if (statusFilter === 'backup' && item.scheduled) return false;
      if (statusFilter === 'saved' && !favoriteIds[item.id]) return false;
      return true;
    });
  }, [selectedCategory, statusFilter, favoriteIds]);

  return (
    <div className="space-y-5 animate-panel">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-ink">口袋美食</h2>
          <p className="mt-1 text-sm text-ink-muted">
            已排入與彈性備選清單 · {visibleItems.length} 筆結果
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start shrink-0">
          <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1 shrink-0">
            {(
              [
                { key: 'all', label: '全部' },
                { key: 'scheduled', label: '已排入' },
                { key: 'backup', label: '備選' },
                { key: 'saved', label: `收藏 (${savedCount})` },
              ] as { key: StatusFilter; label: string }[]
            ).map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setStatusFilter(s.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  statusFilter === s.key
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenCurrency(selectedCategory.startsWith('fr') ? 'EUR' : 'GBP')
            }
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass whitespace-nowrap no-print"
          >
            <Coins className="h-3.5 w-3.5 text-brass" />
            匯率換算
          </button>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORY_LABELS.map((cat) => {
          const active = selectedCategory === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => onCategoryChange(cat.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                active
                  ? 'border-ink bg-ink text-white'
                  : 'border-rule bg-surface text-ink-secondary hover:border-brass hover:text-ink'
              }`}
            >
              <span>{cat.label}</span>
              <span className={active ? 'text-white/70' : 'text-ink-muted'}>
                {categoryCounts[cat.key] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-xl border border-rule bg-surface py-12 text-center text-sm text-ink-muted">
          目前篩選條件下沒有項目。
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const isFav = !!favoriteIds[item.id];
            const isHighlight = highlightName === item.name;

            return (
              <article
                key={item.id}
                className={`flex h-full flex-col justify-between rounded-xl border px-4 py-3.5 transition-colors print-card ${
                  isHighlight
                    ? 'border-brass bg-brass-soft/40 ring-1 ring-brass'
                    : item.cat === 'attr'
                    ? 'border-rule bg-surface-muted/40'
                    : 'border-rule bg-surface'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-editorial text-[15.5px] font-semibold leading-snug text-ink">
                        {item.name}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-muted">
                        <span>{item.typeLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className={item.scheduled ? 'font-medium text-forest' : ''}>
                          {item.scheduled ? '已排入' : '備選'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(item.id)}
                      title={isFav ? '取消收藏' : '加入收藏'}
                      aria-label={isFav ? '取消收藏' : '加入收藏'}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors no-print ${
                        isFav
                          ? 'text-brass hover:bg-brass-soft'
                          : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isFav ? 'fill-brass' : ''}`} />
                    </button>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-rule/60 pt-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenDay(item.fitDay)}
                    className="inline-flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs font-medium text-london transition-colors hover:text-brass"
                  >
                    <span className="truncate">{item.fitText}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                  {item.cat !== 'attr' && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        item.query || `${item.name} ${item.cat.startsWith('fr') ? 'Paris' : 'London'}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-rule bg-surface px-2 py-1 text-[11px] font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass no-print whitespace-nowrap"
                    >
                      <ExternalLink className="h-3 w-3" />
                      評論／菜單
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
