import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, MapPin, Utensils, CalendarClock, ArrowRight } from 'lucide-react';
import {
  itineraryData,
  pocketData,
  bookingAlerts,
  type PocketCategory,
} from '../data/itineraryData';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectDay: (day: number, eventIndex?: number) => void;
  onSelectPocket: (cat: PocketCategory, highlightName?: string) => void;
  onSelectPrep: () => void;
}

interface SearchHit {
  id: string;
  group: 'daily' | 'pocket' | 'booking';
  title: string;
  subtitle: string;
  meta: string;
  onClick: () => void;
}

export function SearchModal({
  open,
  onClose,
  onSelectDay,
  onSelectPocket,
  onSelectPrep,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: SearchHit[] = [];

    itineraryData.forEach((d) => {
      const matchedEventIdx = d.events.findIndex((ev) =>
        `${ev.title} ${ev.station ?? ''} ${ev.note ?? ''} ${ev.tag}`.toLowerCase().includes(q)
      );
      const dayMatch = `${d.date} ${d.theme} ${d.summary} ${d.guide}`.toLowerCase().includes(q);
      if (dayMatch || matchedEventIdx >= 0) {
        results.push({
          id: `day-${d.day}`,
          group: 'daily',
          title: `Day ${d.day} · ${d.theme}`,
          subtitle: matchedEventIdx >= 0 ? d.events[matchedEventIdx].title : d.summary,
          meta: `${d.date} · ${d.city === 'uk' ? '倫敦' : '巴黎'}`,
          onClick: () => {
            onSelectDay(d.day, matchedEventIdx >= 0 ? matchedEventIdx : undefined);
            onClose();
          },
        });
      }
    });

    pocketData.forEach((p) => {
      if (`${p.city} ${p.typeLabel} ${p.name} ${p.desc} ${p.fitText}`.toLowerCase().includes(q)) {
        results.push({
          id: `pocket-${p.id}`,
          group: 'pocket',
          title: p.name,
          subtitle: p.desc,
          meta: `${p.city} · ${p.typeLabel}${p.scheduled ? ' · 已排入' : ''}`,
          onClick: () => {
            onSelectPocket(p.cat, p.name);
            onClose();
          },
        });
      }
    });

    bookingAlerts.forEach((b) => {
      if (`${b.title} ${b.reminder} ${b.openLabel} ${b.tripDateLabel}`.toLowerCase().includes(q)) {
        results.push({
          id: `bk-${b.id}`,
          group: 'booking',
          title: b.title,
          subtitle: b.reminder,
          meta: `開放 ${b.openLabel} · 行程 ${b.tripDateLabel}`,
          onClick: () => {
            onSelectPrep();
            onClose();
          },
        });
      }
    });

    return results.slice(0, 18);
  }, [query, onSelectDay, onSelectPocket, onSelectPrep, onClose]);

  const quickChips = ['羅浮宮', 'Flat Iron', '慢跑', '墓穴', 'Jellycat', 'Eurostar', '花神咖啡'];

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/45 px-4 pt-[10vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="全域搜尋"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-rule bg-surface shadow-2xl animate-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-rule px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋景點、地鐵站、餐廳、日期或搶票項目…"
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-md px-2 py-1 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              清除
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-muted hover:text-ink"
            aria-label="關閉搜尋"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <div>
              <p className="mb-3 text-xs font-medium text-ink-muted">常用關鍵字快搜</p>
              <div className="flex flex-wrap gap-2">
                {quickChips.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => setQuery(word)}
                    className="rounded-md border border-rule bg-paper px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-ink"
                  >
                    {word}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-xs text-ink-muted">
                小提示：任何頁面按 <kbd className="rounded border border-rule bg-paper px-1.5 py-0.5 font-data text-[11px]">⌘K</kbd> 或 <kbd className="rounded border border-rule bg-paper px-1.5 py-0.5 font-data text-[11px]">/</kbd> 可隨時開啟搜尋；在「每日行程」可用 <kbd className="rounded border border-rule bg-paper px-1.5 py-0.5 font-data text-[11px]">←</kbd> <kbd className="rounded border border-rule bg-paper px-1.5 py-0.5 font-data text-[11px]">→</kbd> 切換天數。
              </p>
            </div>
          ) : hits.length === 0 ? (
            <div className="py-10 text-center text-sm text-ink-muted">
              找不到與「{query}」相符的行程、美食或提醒項目。
            </div>
          ) : (
            <div className="divide-y divide-rule">
              {hits.map((h) => {
                const Icon = h.group === 'daily' ? MapPin : h.group === 'pocket' ? Utensils : CalendarClock;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={h.onClick}
                    className="group flex w-full items-start gap-3 py-3 text-left transition-colors hover:bg-paper/70 px-2 rounded-lg"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-ink">{h.title}</span>
                        <span className="text-xs text-ink-muted">{h.meta}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-ink-secondary">{h.subtitle}</p>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
