import { useEffect } from 'react';
import { BookOpen, Copy, ExternalLink, UtensilsCrossed, X } from 'lucide-react';
import type { SpotGuide } from '../data/spotGuides';

interface SpotGuideDrawerProps {
  guide: SpotGuide | null;
  dayLabel: string;
  mapsUrl?: string;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export function SpotGuideDrawer({
  guide,
  dayLabel,
  mapsUrl,
  onClose,
  onNotify,
}: SpotGuideDrawerProps) {
  useEffect(() => {
    if (!guide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guide, onClose]);

  if (!guide) return null;

  const isFood = guide.kind === 'food';

  const handleCopySummary = async () => {
    const lines = [guide.title];
    if (guide.history) lines.push(`背景：${guide.history}`);
    if (guide.highlights?.length) {
      lines.push('必看亮點：');
      guide.highlights.forEach((h) => lines.push(`- ${h}`));
    }
    if (guide.mustOrders?.length) {
      lines.push('招牌必點：');
      guide.mustOrders.forEach((m) => lines.push(`- ${m}`));
    }
    lines.push(`提醒：${guide.tip}`);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      onNotify(isFood ? '已複製必點清單' : '已複製景點小抄');
    } catch {
      onNotify('瀏覽器未允許剪貼簿存取');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-[2px] md:items-stretch md:justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${guide.title} 小抄`}
    >
      <div
        className="flex max-h-[82vh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-rule bg-surface shadow-2xl animate-panel md:h-full md:max-h-none md:max-w-md md:rounded-none md:rounded-l-2xl md:border-l md:border-t-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 pb-1 md:hidden">
          <span className="h-1 w-10 rounded-full bg-rule" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-rule px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-brass">
              {isFood ? (
                <UtensilsCrossed className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{isFood ? '必點小抄' : '歷史小抄'}</span>
              <span aria-hidden="true" className="text-rule">·</span>
              <span className="text-ink-muted tabular-nums">{dayLabel}</span>
            </div>
            <h3 className="mt-1.5 text-lg font-bold leading-snug text-ink">
              {guide.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉小抄"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 text-sm leading-relaxed text-ink-secondary">
          {guide.history && (
            <section>
              <h4 className="text-xs font-semibold text-ink">一句話歷史背景</h4>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
                {guide.history}
              </p>
            </section>
          )}

          {guide.highlights && guide.highlights.length > 0 && (
            <section>
              <h4 className="text-xs font-semibold text-ink">必看亮點</h4>
              <ul className="mt-2 space-y-2.5">
                {guide.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14px] text-ink">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brass"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {guide.mustOrders && guide.mustOrders.length > 0 && (
            <section>
              <h4 className="text-xs font-semibold text-ink">招牌必點</h4>
              <ul className="mt-2 space-y-2.5">
                {guide.mustOrders.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14px] text-ink">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brass"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-xl border border-rule bg-paper px-4 py-3 text-[13px] leading-relaxed text-ink-secondary">
            <strong className="font-semibold text-ink">現場提醒：</strong>
            {guide.tip}
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center gap-2 border-t border-rule px-5 py-3.5 pb-safe">
          {isFood && mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-rule bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-brass hover:text-brass whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              評論／菜單
            </a>
          )}
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-rule bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-brass hover:text-brass whitespace-nowrap"
          >
            <Copy className="h-3.5 w-3.5" />
            {isFood ? '複製必點清單' : '複製重點'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-ink px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brass whitespace-nowrap"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
}
