import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  Copy,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  bookingAlerts,
  defaultChecklistGroups,
  londonPaidSights,
  parisPassTimeline,
  type ChecklistItem,
  type ReservationMemo,
} from '../data/itineraryData';
import { downloadBookingIcs } from '../utils/ics';

interface PrepTabProps {
  checkedMap: Record<string, boolean>;
  onToggleCheck: (id: string) => void;
  onResetChecks: () => void;
  customItems: ChecklistItem[];
  onAddCustomItem: (text: string) => void;
  onRemoveCustomItem: (id: string) => void;
  memos: ReservationMemo[];
  onUpdateMemo: (id: string, patch: Partial<ReservationMemo>) => void;
  onOpenDay: (day: number) => void;
  onNotify: (msg: string) => void;
}

type PrepSection = 'tickets' | 'checklist' | 'memos';
type CheckFilter = 'all' | 'todo' | 'done';

function daysRemaining(isoDate: string): number {
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split('-').map(Number);
  return Math.ceil((Date.UTC(y, m - 1, d) - todayUtc) / 86400000);
}

export function PrepTab({
  checkedMap,
  onToggleCheck,
  onResetChecks,
  customItems,
  onAddCustomItem,
  onRemoveCustomItem,
  memos,
  onUpdateMemo,
  onOpenDay,
  onNotify,
}: PrepTabProps) {
  const [section, setSection] = useState<PrepSection>('tickets');
  const [checkFilter, setCheckFilter] = useState<CheckFilter>('all');
  const [newTodoText, setNewTodoText] = useState('');

  const allGroups = useMemo(() => {
    const groups = [...defaultChecklistGroups];
    if (customItems.length > 0) {
      groups.push({
        id: 'grp-custom',
        title: '自訂補充待辦',
        items: customItems,
      });
    }
    return groups;
  }, [customItems]);

  const { totalCount, doneCount } = useMemo(() => {
    let total = 0;
    let done = 0;
    allGroups.forEach((g) => {
      g.items.forEach((it) => {
        total += 1;
        if (checkedMap[it.id]) done += 1;
      });
    });
    return { totalCount: total, doneCount: done };
  }, [allGroups, checkedMap]);

  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTodoText.trim();
    if (!trimmed) return;
    onAddCustomItem(trimmed);
    setNewTodoText('');
    onNotify('已新增自訂待辦項目');
  };

  const handleExportIcs = (bk: (typeof bookingAlerts)[number]) => {
    downloadBookingIcs({
      title: `搶票提醒｜${bk.title}`,
      date: bk.openIso,
      description: `對應行程：${bk.tripDateLabel}\n關鍵提醒：${bk.reminder}`,
      alarmMinutesBefore: 60 * 12,
    });
    onNotify(`已下載「${bk.title}」行事曆提醒檔`);
  };

  const handleCopyCode = async (label: string, code: string) => {
    if (!code.trim()) return;
    try {
      await navigator.clipboard.writeText(code.trim());
      onNotify(`已複製 ${label} 代號`);
    } catch {
      onNotify('瀏覽器未允許剪貼簿存取');
    }
  };

  return (
    <div className="space-y-6 animate-panel">
      {/* Focused Sub-tab Header */}
      <div className="flex flex-col gap-3 border-b border-rule pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-ink">準備與搶票</h2>
          <p className="mt-1 text-sm text-ink-muted tabular-nums">
            待辦進度 {doneCount}/{totalCount}（{pct}%）· 切換分頁一次專心看一塊
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1 self-start shrink-0 no-print">
          {(
            [
              { key: 'tickets', label: '搶票與 Pass' },
              { key: 'checklist', label: `待辦檢核` },
              { key: 'memos', label: '訂位備忘' },
            ] as { key: PrepSection; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSection(tab.key)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                section === tab.key ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-view 1: Booking Countdown + Pass Visual Timeline */}
      {section === 'tickets' && (
        <div className="space-y-8 animate-panel">
          <section>
            <h3 className="mb-3 font-editorial text-lg font-semibold text-ink">2027 關鍵搶票行事曆</h3>
            <div className="overflow-hidden rounded-xl border border-rule bg-surface print-card">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-rule bg-surface-muted/60 text-xs font-semibold text-ink-secondary">
                      <th className="px-4 py-3">預估開放日</th>
                      <th className="px-4 py-3">倒數</th>
                      <th className="px-4 py-3">搶票項目</th>
                      <th className="px-4 py-3">行程日</th>
                      <th className="px-4 py-3 text-right no-print">提醒</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {bookingAlerts.map((bk) => {
                      const left = daysRemaining(bk.openIso);
                      const leftLabel =
                        left > 0 ? `${left} 天` : left === 0 ? '今日' : '已過';

                      return (
                        <tr key={bk.id} className={bk.urgent ? 'bg-paris-soft/50' : ''}>
                          <td className="px-4 py-3.5 align-top whitespace-nowrap">
                            <div className="font-semibold text-ink tabular-nums">{bk.openLabel}</div>
                            <div className={`text-xs ${bk.urgent ? 'font-semibold text-paris' : 'text-ink-muted'}`}>
                              {bk.openSub}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 align-top whitespace-nowrap font-data text-xs tabular-nums text-ink-secondary">
                            {leftLabel}
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <div className="flex items-center gap-1.5 font-semibold text-ink">
                              {bk.urgent && <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-paris" />}
                              {bk.title}
                            </div>
                            <div className="mt-0.5 text-xs text-ink-secondary">{bk.reminder}</div>
                          </td>
                          <td className="px-4 py-3.5 align-top whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onOpenDay(bk.tripDay)}
                              className="text-xs font-medium text-london hover:underline tabular-nums"
                            >
                              {bk.tripDateLabel} →
                            </button>
                          </td>
                          <td className="px-4 py-3.5 align-top text-right whitespace-nowrap no-print">
                            <button
                              type="button"
                              onClick={() => handleExportIcs(bk)}
                              className="inline-flex items-center gap-1 rounded-md border border-rule bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass"
                            >
                              <CalendarPlus className="h-3.5 w-3.5" />
                              .ics
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-rule bg-surface p-5 print-card">
              <div className="text-xs font-semibold text-paris">法國 · Paris Museum Pass（96h）</div>
              <h3 className="mt-1 font-editorial text-base font-semibold text-ink">
                10/3 13:00 啟用 → 10/7 13:00 截止
              </h3>

              <div className="mt-4">
                <div className="relative h-2 w-full rounded-full bg-surface-muted">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-r from-brass to-paris opacity-85" />
                  {parisPassTimeline.map((pt) => {
                    const leftPct = Math.min(98, Math.max(2, (pt.hourOffset / 96) * 100));
                    return (
                      <button
                        key={pt.name}
                        type="button"
                        onClick={() => onOpenDay(pt.day)}
                        title={`${pt.date} ${pt.time} ${pt.name}`}
                        style={{ left: `${leftPct}%` }}
                        className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-ink shadow-sm transition-transform hover:scale-125"
                      />
                    );
                  })}
                </div>
                <div className="mt-1.5 flex justify-between font-data text-[10.5px] text-ink-muted tabular-nums">
                  <span>0h · 10/3</span>
                  <span>48h · 10/5</span>
                  <span>96h · 10/7</span>
                </div>
              </div>

              <div className="mt-4 divide-y divide-rule text-sm">
                {parisPassTimeline.map((pt) => (
                  <div key={pt.name} className="flex items-center justify-between gap-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenDay(pt.day)}
                      className="font-medium text-ink hover:text-brass text-left transition-colors"
                    >
                      {pt.name}
                    </button>
                    <span className="shrink-0 font-data text-xs text-ink-muted tabular-nums">
                      {pt.date.split('（')[0]} {pt.time}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-ink-muted">
                艾菲爾鐵塔、地下墓穴與歌劇院不含於 Pass，需另行購票。
              </p>
            </div>

            <div className="rounded-xl border border-rule bg-surface p-5 print-card">
              <div className="text-xs font-semibold text-london">英國 · 兩日集中付費景點</div>
              <h3 className="mt-1 font-editorial text-base font-semibold text-ink">
                9/27（一）與 9/28（二）重點預約
              </h3>

              <div className="mt-4 divide-y divide-rule text-sm">
                {londonPaidSights.map((s) => (
                  <div key={s.name} className="flex items-start justify-between gap-3 py-2.5">
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenDay(s.day)}
                        className="font-medium text-ink hover:text-brass text-left transition-colors"
                      >
                        {s.name}
                      </button>
                      <div className="mt-0.5 text-xs text-ink-muted">{s.note}</div>
                    </div>
                    <span className="shrink-0 font-data text-xs text-ink-muted tabular-nums">
                      {s.date.split('（')[0]}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-ink-muted">
                Sky Garden 暫定免費公共區（非夜景）；看夜景需改訂餐廳或酒吧。
              </p>
            </div>
          </section>
        </div>
      )}

      {/* Sub-view 2: Checklist */}
      {section === 'checklist' && (
        <div className="space-y-5 animate-panel">
          <div className="rounded-xl border border-rule bg-surface p-4 print-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1">
                {(['all', 'todo', 'done'] as CheckFilter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCheckFilter(f)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      checkFilter === f ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {f === 'all' ? '全部' : f === 'todo' ? '未完成' : '已完成'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onResetChecks}
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重設勾選
              </button>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                style={{ width: `${pct}%` }}
                className="h-full rounded-full bg-forest transition-all duration-300"
              />
            </div>

            <form onSubmit={handleAddTodo} className="mt-4 flex flex-col gap-2 sm:flex-row no-print">
              <input
                type="text"
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                placeholder="新增自訂待辦（例如：換英鎊、買歐洲網卡…）"
                className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2 text-sm text-ink outline-none placeholder:text-ink-muted focus:border-brass"
              />
              <button
                type="submit"
                className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brass whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                新增
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {allGroups.map((grp) => {
              const visibleItems = grp.items.filter((it) => {
                const isDone = !!checkedMap[it.id];
                if (checkFilter === 'todo') return !isDone;
                if (checkFilter === 'done') return isDone;
                return true;
              });

              return (
                <div key={grp.id} className="rounded-xl border border-rule bg-surface p-5 print-card">
                  <h3 className="font-editorial text-base font-semibold text-ink">{grp.title}</h3>
                  {visibleItems.length === 0 ? (
                    <p className="mt-3 text-xs text-ink-muted">目前沒有符合條件的項目。</p>
                  ) : (
                    <div className="mt-3 divide-y divide-rule/75">
                      {visibleItems.map((it) => {
                        const isDone = !!checkedMap[it.id];
                        return (
                          <div key={it.id} className="flex items-start gap-3 py-3">
                            <button
                              type="button"
                              onClick={() => onToggleCheck(it.id)}
                              aria-label={isDone ? '取消勾選' : '標記完成'}
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                isDone
                                  ? 'border-forest bg-forest text-white'
                                  : 'border-rule bg-surface text-transparent hover:border-forest'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleCheck(it.id)}
                              className={`flex-1 text-left text-sm leading-relaxed transition-colors ${
                                isDone ? 'text-ink-muted line-through' : 'text-ink'
                              }`}
                            >
                              {it.text}
                            </button>
                            {it.custom && (
                              <button
                                type="button"
                                onClick={() => onRemoveCustomItem(it.id)}
                                className="mt-0.5 shrink-0 text-ink-muted hover:text-paris no-print"
                                aria-label="刪除自訂項目"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-view 3: Editable Reservation Memos */}
      {section === 'memos' && (
        <div className="space-y-4 animate-panel">
          <p className="text-xs text-ink-muted">
            登入 Google 後會自動同步到你的雲端帳戶；未登入時則保存在此瀏覽器。填入代號後會出現「複製代號」按鈕。
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {memos.map((m) => (
              <div key={m.id} className="rounded-xl border border-rule bg-surface p-4 print-card">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-brass">{m.category}</span>
                  {m.code.trim() && (
                    <button
                      type="button"
                      onClick={() => handleCopyCode(m.label, m.code)}
                      className="inline-flex items-center gap-1 font-medium text-london hover:underline no-print"
                    >
                      <Copy className="h-3 w-3" />
                      複製代號
                    </button>
                  )}
                </div>
                <h3 className="mt-1 text-sm font-semibold text-ink">{m.label}</h3>
                <p className="mt-0.5 text-xs text-ink-muted">{m.dateHint}</p>

                <div className="mt-3 space-y-2">
                  <input
                    type="text"
                    value={m.provider}
                    onChange={(e) => onUpdateMemo(m.id, { provider: e.target.value })}
                    placeholder="飯店名稱 / 航空公司 / 車次"
                    className="w-full rounded-md border border-rule bg-paper px-2.5 py-1.5 text-xs text-ink outline-none placeholder:text-ink-muted/80 focus:border-brass"
                  />
                  <input
                    type="text"
                    value={m.code}
                    onChange={(e) => onUpdateMemo(m.id, { code: e.target.value })}
                    placeholder="訂位代號 (PNR)"
                    className="w-full rounded-md border border-rule bg-paper px-2.5 py-1.5 font-data text-xs text-ink outline-none placeholder:font-sans placeholder:text-ink-muted/80 focus:border-brass"
                  />
                  <textarea
                    rows={2}
                    value={m.notes}
                    onChange={(e) => onUpdateMemo(m.id, { notes: e.target.value })}
                    placeholder="地址、退房時間、報到備註…"
                    className="w-full resize-none rounded-md border border-rule bg-paper px-2.5 py-1.5 text-xs text-ink outline-none placeholder:text-ink-muted/80 focus:border-brass"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
