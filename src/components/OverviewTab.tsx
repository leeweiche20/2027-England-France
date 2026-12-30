import { useMemo, useState } from 'react';
import { ArrowUpRight, CalendarClock, Wallet } from 'lucide-react';
import { itineraryData, TRIP_START_ISO } from '../data/itineraryData';
import { describeWeatherCode, type WeatherBundle } from '../services/weather';
import heroImage from '../assets/images/hero_london_paris_1798615204180.jpg';

interface OverviewTabProps {
  todayTripDay: number | null;
  weather: WeatherBundle | null;
  totalExpenseTwd: number;
  expenseCount: number;
  budgetTwd: number;
  onOpenDay: (day: number) => void;
  onOpenPrep: () => void;
  onOpenExpenses: () => void;
  visitedStops: Record<string, boolean>;
}

type OverviewFilter = 'all' | 'uk' | 'fr' | 'run' | 'klook' | 'show' | 'pass';

const FILTER_OPTIONS: { key: OverviewFilter; label: string }[] = [
  { key: 'all', label: '全部 15 天' },
  { key: 'uk', label: '倫敦段' },
  { key: 'fr', label: '巴黎段' },
  { key: 'run', label: '5km 慢跑' },
  { key: 'klook', label: 'Klook 一日遊' },
  { key: 'show', label: '晚間秀' },
  { key: 'pass', label: 'Pass 適用日' },
];

function getDaysUntil(isoDate: string): number {
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split('-').map(Number);
  const targetUtc = Date.UTC(y, m - 1, d);
  return Math.ceil((targetUtc - todayUtc) / 86400000);
}

export function OverviewTab({
  todayTripDay,
  weather,
  totalExpenseTwd,
  expenseCount,
  budgetTwd,
  onOpenDay,
  onOpenPrep,
  onOpenExpenses,
  visitedStops,
}: OverviewTabProps) {
  const [filter, setFilter] = useState<OverviewFilter>('all');

  const daysUntilTrip = useMemo(() => getDaysUntil(TRIP_START_ISO), []);

  const filteredDays = useMemo(
    () => itineraryData.filter((d) => filter === 'all' || d.tags.includes(filter)),
    [filter]
  );

  const countdownLabel =
    daysUntilTrip > 0
      ? `距離出發還有 ${daysUntilTrip} 天`
      : daysUntilTrip === 0
      ? '今日出發'
      : daysUntilTrip >= -14
      ? `旅程第 ${Math.abs(daysUntilTrip) + 1} 天`
      : '旅程已圓滿結束';

  return (
    <div className="space-y-8 animate-panel">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#111926] text-white">
        <img
          src={heroImage}
          alt="倫敦與巴黎黃昏河岸石橋風景"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0e1522]/92 via-[#0e1522]/75 to-[#0e1522]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0e1522]/90 via-transparent to-[#0e1522]/25"
        />

        <div className="relative z-10 px-6 py-7 md:px-10 md:py-9">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wider text-[#e8d5b2]">
                <span className="tabular-nums">2027.09.25 — 10.09</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{countdownLabel}</span>
              </div>
              <h1 className="mt-2 font-editorial text-3xl font-semibold leading-tight tracking-wide text-white [text-wrap:balance] md:text-[38px]">
                2027 英國・法國 15 天 14 夜行程
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenDay(todayTripDay ?? 1)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#c59b5f] px-5 py-2 text-sm font-semibold text-[#11161f] transition-colors hover:bg-[#d4ae76] whitespace-nowrap"
              >
                {todayTripDay !== null ? `打開今日行程（D${todayTripDay}）` : '打開每日地圖'}
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenPrep}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 whitespace-nowrap"
              >
                <CalendarClock className="h-4 w-4" />
                搶票與檢核
              </button>
            </div>
          </div>

          {/* 4-column Operational Briefing Strip */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 lg:grid-cols-4">
            <div>
              <div className="text-[11px] font-medium tracking-wider text-[#e8d5b2]">去回航班</div>
              <div className="mt-1 text-xs leading-relaxed text-slate-100 tabular-nums sm:text-[13px]">
                9/25 12:25 抵 LHR T3
                <br />
                10/9 21:55 離 CDG T3
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium tracking-wider text-[#e8d5b2]">跨城移動</div>
              <div className="mt-1 text-xs leading-relaxed text-slate-100 tabular-nums sm:text-[13px]">
                10/2 下午 Eurostar
                <br />
                St Pancras → 巴黎北站
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium tracking-wider text-[#e8d5b2]">定點住宿</div>
              <div className="mt-1 text-xs leading-relaxed text-slate-100 sm:text-[13px]">
                倫敦 Bloomsbury 7 晚
                <br />
                巴黎 Opéra 7 晚
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium tracking-wider text-[#e8d5b2]">通行證與晨跑</div>
              <div className="mt-1 text-xs leading-relaxed text-slate-100 tabular-nums sm:text-[13px]">
                巴黎 Pass 10/3–10/7
                <br />
                5km：9/27 · 10/4
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact 15-day Load Forecast Strip */}
      <section className="rounded-xl border border-rule bg-surface px-5 py-4 print-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-sm font-semibold text-ink">15 日負荷預報</h2>
            {(weather?.uk || weather?.fr) && (
              <span className="text-[11.5px] text-ink-muted tabular-nums">
                {weather.uk &&
                  `倫敦即時 ${weather.uk.currentTempC}°C ${describeWeatherCode(weather.uk.currentCode).label}`}
                {weather.uk && weather.fr ? ' · ' : ''}
                {weather.fr &&
                  `巴黎即時 ${weather.fr.currentTempC}°C ${describeWeatherCode(weather.fr.currentCode).label}`}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.5px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-forest" />
              輕鬆
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-london" />
              標準
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-brass" />
              一日遊
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-paris" />
              高強度
            </span>
          </div>
        </div>

        <div className="mt-3 overflow-x-auto pb-0.5 no-scrollbar">
          <div className="min-w-[540px]">
            <div className="grid h-16 grid-cols-15 items-end gap-1.5 border-b border-rule/80">
              {itineraryData.map((d) => {
                let barColor = 'bg-london';
                if (d.tags.includes('klook')) barColor = 'bg-brass';
                else if (d.fatigue >= 80) barColor = 'bg-paris';
                else if (d.fatigue <= 60 || d.tags.includes('run')) barColor = 'bg-forest';

                const isToday = d.day === todayTripDay;
                const isHighlighted = filter === 'all' || d.tags.includes(filter) || isToday;

                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => onOpenDay(d.day)}
                    title={`${isToday ? '【今日】' : ''}Day ${d.day} (${d.date})：${d.theme}（負荷 ${d.fatigue}）`}
                    className={`group flex h-full flex-col items-center justify-end transition-opacity focus-visible:outline-2 focus-visible:outline-brass ${
                      isHighlighted ? 'opacity-100' : 'opacity-20 hover:opacity-65'
                    }`}
                  >
                    {isToday && (
                      <span
                        aria-hidden="true"
                        className="mb-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brass"
                      />
                    )}
                    <span
                      style={{ height: `${Math.max(18, d.fatigue)}%` }}
                      className={`w-full max-w-[28px] rounded-t-sm ${barColor} transition-transform duration-150 group-hover:scale-y-110 origin-bottom ${
                        isToday ? 'ring-2 ring-brass ring-offset-1 ring-offset-surface' : ''
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <div className="mt-1.5 grid grid-cols-15 gap-1.5 text-center font-data text-[10.5px] text-ink-muted tabular-nums">
              {itineraryData.map((d) => {
                const isToday = d.day === todayTripDay;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => onOpenDay(d.day)}
                    className={`transition-colors ${
                      isToday ? 'font-bold text-brass' : 'hover:text-ink'
                    }`}
                  >
                    {isToday ? '今日' : d.date.split('（')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Trip Expense Strip */}
      <section className="flex flex-col gap-3 rounded-xl border border-rule bg-surface px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between print-card">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
            <Wallet className="h-4 w-4 text-brass" />
            旅費記帳
          </span>
          <span className="font-data text-sm font-semibold text-ink tabular-nums">
            NT$ {totalExpenseTwd.toLocaleString('en-US')}
          </span>
          <span className="text-xs text-ink-muted tabular-nums">
            {expenseCount > 0 ? `${expenseCount} 筆紀錄` : '尚未新增消費'}
            {budgetTwd > 0 ? ` · 預算 NT$ ${budgetTwd.toLocaleString('en-US')}` : ''}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenExpenses}
          className="inline-flex min-h-[36px] items-center justify-center gap-1.5 self-start rounded-lg border border-rule bg-paper px-3.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-brass hover:text-brass sm:self-auto whitespace-nowrap"
        >
          打開記帳本
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* Filter Bar & Clean 15-Day Grid */}
      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-editorial text-xl font-semibold text-ink">
            每日一覽
            <span className="ml-2 font-sans text-xs font-normal text-ink-muted tabular-nums">
              {filteredDays.length} 天
            </span>
          </h2>

          <div
            className="flex items-center gap-1 overflow-x-auto rounded-lg bg-surface-muted p-1 no-scrollbar"
            role="tablist"
            aria-label="篩選行程天數"
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={filter === opt.key}
                onClick={() => setFilter(opt.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === opt.key
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {filteredDays.map((d) => {
            const totalStops = d.events.length;
            const doneStops = d.events.filter((_, idx) => visitedStops[`d${d.day}-${idx}`]).length;
            const cityColor = d.city === 'uk' ? 'text-london' : 'text-paris';

            const tagNote = d.tags.includes('run')
              ? '5km 晨跑'
              : d.tags.includes('klook')
              ? 'Klook 一日遊'
              : d.tags.includes('show')
              ? '晚間秀'
              : d.tags.includes('pass')
              ? 'Pass 適用'
              : d.paceLabel;

            const isToday = d.day === todayTripDay;

            return (
              <button
                key={d.day}
                type="button"
                onClick={() => onOpenDay(d.day)}
                className={`group flex h-full flex-col justify-between rounded-xl border px-5 py-4 text-left transition-all duration-150 hover:border-brass focus-visible:outline-2 focus-visible:outline-brass print-card ${
                  isToday
                    ? 'border-brass bg-brass-soft/35 ring-1 ring-brass/35'
                    : 'border-rule bg-surface'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-data font-medium text-brass tabular-nums">
                      D{String(d.day).padStart(2, '0')} · {d.date}
                      {isToday && (
                        <span className="ml-2 font-sans font-semibold text-brass">· 今日</span>
                      )}
                    </span>
                    <span className={`font-medium ${cityColor}`}>
                      {d.city === 'uk' ? '倫敦' : '巴黎'}
                    </span>
                  </div>

                  <h3 className="mt-2 font-editorial text-[16px] font-semibold leading-snug text-ink group-hover:text-brass transition-colors">
                    {d.theme}
                  </h3>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span>{tagNote}</span>
                  <span className="font-data text-[11px] tabular-nums shrink-0">
                    {doneStops > 0 ? `已走 ${doneStops}/${totalStops}` : `${totalStops} 站`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
